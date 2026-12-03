from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from app.core.dependencies import get_db, get_current_user, require_seller, require_verified_seller
from app.models.seller import Seller, SellerDocument, SellerVerificationStatus
from app.models.user import User
from app.models.craving import Cluster, ClusterStatus
from app.models.offer import Offer, OfferStatus
from app.models.order import Order, OrderStatus
from app.models.forecast import Forecast
from app.schemas.seller import (
    SellerRegistrationRequest,
    SellerProfileUpdate,
    SellerProfileResponse,
    SellerPublicProfileResponse,
    SellerDashboardResponse,
    SellerDemandItem,
)
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.post("/register", response_model=SellerProfileResponse, status_code=status.HTTP_201_CREATED)
async def register_seller(
    request: SellerRegistrationRequest,
    user: User = Depends(require_seller),
    db: AsyncSession = Depends(get_db),
):
    """Register a new seller profile."""
    # Check if seller profile already exists
    existing = await db.execute(select(Seller).where(Seller.user_id == user.id))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Seller profile already exists")

    seller = Seller(
        user_id=user.id,
        kitchen_name=request.kitchen_name,
        contact=request.contact,
        area_id=request.area_id,
        cuisines=request.cuisines,
        daily_capacity=request.daily_capacity,
        service_radius_km=request.service_radius_km,
        fssai_number=request.fssai_number,
        hygiene_declaration=request.hygiene_declaration,
        verification_status=SellerVerificationStatus.PENDING,
    )

    db.add(seller)
    await db.commit()
    await db.refresh(seller)

    return SellerProfileResponse.model_validate(seller)


@router.get("/me", response_model=SellerProfileResponse)
async def get_seller_profile(
    seller: Seller = Depends(require_verified_seller),
):
    """Get current seller's profile."""
    return SellerProfileResponse.model_validate(seller)


@router.patch("/me", response_model=SellerProfileResponse)
async def update_seller_profile(
    request: SellerProfileUpdate,
    seller: Seller = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Update seller profile."""
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(seller, field, value)

    await db.commit()
    await db.refresh(seller)

    return SellerProfileResponse.model_validate(seller)


@router.get("/me/public", response_model=SellerPublicProfileResponse)
async def get_public_seller_profile(
    seller: Seller = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get public seller profile."""
    # Get review count
    review_count_result = await db.execute(
        select(func.count()).select_from(__import__('app.models.order', fromlist=['Review']).Review).where(
            __import__('app.models.order', fromlist=['Review']).Review.seller_id == seller.id
        )
    )
    review_count = review_count_result.scalar() or 0

    area_result = await db.execute(
        select(__import__('app.models.user', fromlist=['Area']).Area).where(
            __import__('app.models.user', fromlist=['Area']).Area.id == seller.area_id
        )
    )
    area = area_result.scalar_one_or_none()

    return SellerPublicProfileResponse(
        id=seller.id,
        kitchen_name=seller.kitchen_name,
        owner=seller.user.name if seller.user else "",
        bio=None,
        area=area.name if area else "",
        cuisines=seller.cuisines,
        rating_average=float(seller.rating_average),
        review_count=review_count,
        verified=seller.verification_status == SellerVerificationStatus.APPROVED,
        verification_status=seller.verification_status,
        lead_time="Pre-order by 10 PM for next-day lunch",
        capacity=seller.daily_capacity,
        delivery_radius_km=float(seller.service_radius_km),
        accepting_orders=seller.accepting_orders if hasattr(seller, 'accepting_orders') else True,
    )


@router.get("/dashboard", response_model=SellerDashboardResponse)
async def get_seller_dashboard(
    seller: Seller = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get seller dashboard metrics."""
    # Count active clusters in seller's area
    clusters_result = await db.execute(
        select(func.count()).select_from(Cluster).where(
            Cluster.area_id == seller.area_id,
            Cluster.status == ClusterStatus.GATHERING,
        )
    )
    incoming_demand = clusters_result.scalar() or 0

    # Active offers
    active_offers_result = await db.execute(
        select(func.count()).select_from(Offer).where(
            Offer.seller_id == seller.id,
            Offer.status.in_([OfferStatus.OPEN, OfferStatus.ACCEPTED, OfferStatus.BATCH_CONFIRMED]),
        )
    )
    active_offers = active_offers_result.scalar() or 0

    # Confirmed batches
    confirmed_batches_result = await db.execute(
        select(func.count()).select_from(Forecast).where(
            Forecast.seller_id == seller.id,
            Forecast.accepted_quantity.is_not(None),
        )
    )
    confirmed_batches = confirmed_batches_result.scalar() or 0

    # Today's orders
    from datetime import datetime, timezone, date
    today = datetime.now(timezone.utc).date()
    todays_orders_result = await db.execute(
        select(func.count()).select_from(Order).where(
            Order.seller_id == seller.id,
            func.date(Order.created_at) == today,
            Order.status != OrderStatus.CANCELLED,
        )
    )
    todays_orders = todays_orders_result.scalar() or 0

    # Today's earnings
    todays_earnings_result = await db.execute(
        select(func.coalesce(func.sum(Order.total_amount), 0)).select_from(Order).where(
            Order.seller_id == seller.id,
            func.date(Order.created_at) == today,
            Order.status != OrderStatus.CANCELLED,
        )
    )
    todays_earnings = todays_earnings_result.scalar() or 0

    return SellerDashboardResponse(
        incoming_demand_count=incoming_demand,
        active_offers_count=active_offers,
        confirmed_batches_count=confirmed_batches,
        todays_orders_count=todays_orders,
        todays_earnings=todays_earnings,
        average_rating=float(seller.rating_average),
        upcoming_preparations=0,
        recent_activity=[],
    )


@router.get("/demand", response_model=PaginatedResponse[SellerDemandItem])
async def get_nearby_demand(
    params: PaginationParams = Depends(),
    seller: Seller = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get demand clusters suitable for the seller."""
    # This is a simplified implementation
    # In production, this would use the recommendation service
    result = await db.execute(
        select(Cluster)
        .where(
            Cluster.area_id == seller.area_id,
            Cluster.status == ClusterStatus.GATHERING,
        )
        .offset(params.offset)
        .limit(params.limit)
    )
    clusters = result.scalars().all()

    items = []
    for cluster in clusters:
        # Get dish info
        dish_result = await db.execute(
            select(__import__('app.models.dish', fromlist=['Dish']).Dish).where(
                __import__('app.models.dish', fromlist=['Dish']).Dish.id == cluster.dish_id
            )
        )
        dish = dish_result.scalar_one_or_none()

        # Get area info
        area_result = await db.execute(
            select(__import__('app.models.user', fromlist=['Area']).Area).where(
                __import__('app.models.user', fromlist=['Area']).Area.id == cluster.area_id
            )
        )
        area = area_result.scalar_one_or_none()

        items.append(SellerDemandItem(
            cluster_id=cluster.id,
            dish=dish.canonical_name if dish else "Unknown",
            cuisine=dish.cuisine if dish else "Unknown",
            area=area.name if area else "Unknown",
            day="Tomorrow",
            time="Lunch",
            estimated_requests=cluster.customer_count,
            target_portions=cluster.total_portions,
            confirmed_reservations=0,
            distance_km=1.0,
            recommendation_score=0.8,
            recommendation_reason="Nearby demand matching your cuisine",
        ))

    total_result = await db.execute(
        select(func.count()).select_from(Cluster).where(
            Cluster.area_id == seller.area_id,
            Cluster.status == ClusterStatus.GATHERING,
        )
    )
    total = total_result.scalar() or 0

    return PaginatedResponse.create(items, total, params)


@router.get("/{seller_id}/public", response_model=SellerPublicProfileResponse)
async def get_seller_public_profile(
    seller_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Get public seller profile by ID."""
    result = await db.execute(
        select(Seller).options(selectinload(Seller.user)).where(Seller.id == seller_id)
    )
    seller = result.scalar_one_or_none()

    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    if seller.verification_status != SellerVerificationStatus.APPROVED:
        raise HTTPException(status_code=404, detail="Seller not available")

    review_count_result = await db.execute(
        select(func.count()).select_from(__import__('app.models.order', fromlist=['Review']).Review).where(
            __import__('app.models.order', fromlist=['Review']).Review.seller_id == seller.id
        )
    )
    review_count = review_count_result.scalar() or 0

    area_result = await db.execute(
        select(__import__('app.models.user', fromlist=['Area']).Area).where(
            __import__('app.models.user', fromlist=['Area']).Area.id == seller.area_id
        )
    )
    area = area_result.scalar_one_or_none()

    return SellerPublicProfileResponse(
        id=seller.id,
        kitchen_name=seller.kitchen_name,
        owner=seller.user.name if seller.user else "",
        bio=None,
        area=area.name if area else "",
        cuisines=seller.cuisines,
        rating_average=float(seller.rating_average),
        review_count=review_count,
        verified=seller.verification_status == SellerVerificationStatus.APPROVED,
        verification_status=seller.verification_status,
        lead_time="Pre-order by 10 PM for next-day lunch",
        capacity=seller.daily_capacity,
        delivery_radius_km=float(seller.service_radius_km),
        accepting_orders=getattr(seller, 'accepting_orders', True),
    )