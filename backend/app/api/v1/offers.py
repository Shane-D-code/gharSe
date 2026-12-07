from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from datetime import datetime
from app.core.dependencies import get_db, get_current_user, require_customer, require_verified_seller
from app.models.offer import Offer, OfferStatus, OfferKind
from app.models.craving import Cluster
from app.models.order import Order
from app.models.user import User
from app.schemas.offer import (
    OfferCreate,
    OfferUpdate,
    OfferResponse,
    OfferCustomerView,
    OfferSellerView,
    ForecastResponse,
    CapacityUpdateRequest,
)
from app.schemas.common import PaginationParams, PaginatedResponse
from app.services.offer_service import create_offer, get_offers_for_customer

router = APIRouter()


@router.post("", response_model=OfferResponse, status_code=status.HTTP_201_CREATED)
async def submit_offer(
    request: OfferCreate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Submit a new offer."""
    # Validate cluster exists and is open
    if request.cluster_id:
        cluster_result = await db.execute(
            select(Cluster).where(Cluster.id == request.cluster_id)
        )
        cluster = cluster_result.scalar_one_or_none()
        if not cluster:
            raise HTTPException(status_code=404, detail="Cluster not found")
        if cluster.status != "GATHERING":
            raise HTTPException(status_code=400, detail="Cluster is not accepting offers")

    # Validate capacity
    if request.portions_total > seller.daily_capacity:
        raise HTTPException(status_code=400, detail="Portions exceed daily capacity")

    # Validate deadline
    if request.reservation_deadline >= request.prep_ready_at:
        raise HTTPException(status_code=400, detail="Reservation deadline must be before preparation time")

    offer = await create_offer(db, seller.id, request)
    return OfferResponse.model_validate(offer)


@router.get("", response_model=PaginatedResponse[OfferCustomerView])
async def list_offers(
    params: PaginationParams = Depends(),
    dish: Optional[str] = Query(None),
    cuisine: Optional[str] = Query(None),
    day: Optional[str] = Query(None),
    time_window: Optional[str] = Query(None),
    budget_min: Optional[int] = Query(None),
    budget_max: Optional[int] = Query(None),
    kind: Optional[str] = Query(None),
    sort: str = Query("recommended"),
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """List offers for customer (with filters)."""
    offers = await get_offers_for_customer(db, user.id, {
        "dish": dish,
        "cuisine": cuisine,
        "day": day,
        "time_window": time_window,
        "budget_min": budget_min,
        "budget_max": budget_max,
        "kind": kind,
        "sort": sort,
    })

    total = len(offers)
    items = offers[params.offset:params.offset + params.limit]

    return PaginatedResponse.create(items, total, params)


@router.get("/{offer_id}", response_model=OfferResponse)
async def get_offer(
    offer_id: UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get offer detail."""
    result = await db.execute(
        select(Offer).options(selectinload(Offer.seller)).where(Offer.id == offer_id)
    )
    offer = result.scalar_one_or_none()

    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    return OfferResponse.model_validate(offer)


# Seller endpoints
@router.get("/seller/me", response_model=PaginatedResponse[OfferSellerView])
async def list_my_offers(
    params: PaginationParams = Depends(),
    status_filter: Optional[str] = Query(None),
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """List seller's own offers."""
    query = select(Offer).where(Offer.seller_id == seller.id)

    if status_filter:
        query = query.where(Offer.status == status_filter)

    query = query.order_by(Offer.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    offers = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Offer).where(Offer.seller_id == seller.id)
    )
    total = total_result.scalar() or 0

    items = []
    for offer in offers:
        forecast_result = await db.execute(
            select(__import__('app.models.order', fromlist=['Forecast']).Forecast).where(
                __import__('app.models.order', fromlist=['Forecast']).Forecast.offer_id == offer.id
            )
        )
        forecast = forecast_result.scalar_one_or_none()

        items.append(OfferSellerView(
            id=offer.id,
            cluster_id=offer.cluster_id,
            dish="Dish",
            cuisine="Cuisine",
            price_per_portion=offer.price_per_portion,
            portions_total=offer.portions_total,
            portions_reserved=offer.portions_reserved,
            prep_ready_at=offer.prep_ready_at,
            pickup_point=offer.pickup_point,
            delivery_eligible=offer.delivery_eligible,
            status=offer.status,
            kind=offer.kind,
            created_at=offer.created_at,
            forecast=ForecastResponse.model_validate(forecast) if forecast else None,
        ))

    return PaginatedResponse.create(items, total, params)


@router.patch("/{offer_id}", response_model=OfferResponse)
async def update_offer(
    offer_id: UUID,
    request: OfferUpdate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Update an offer (only owner can update)."""
    result = await db.execute(
        select(Offer).where(Offer.id == offer_id, Offer.seller_id == seller.id)
    )
    offer = result.scalar_one_or_none()

    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    if offer.status not in [OfferStatus.SUBMITTED, OfferStatus.OPEN]:
        raise HTTPException(status_code=400, detail="Cannot update offer in current state")

    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(offer, field, value)

    await db.commit()
    await db.refresh(offer)

    return OfferResponse.model_validate(offer)


@router.delete("/{offer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def withdraw_offer(
    offer_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Withdraw an offer."""
    result = await db.execute(
        select(Offer).where(Offer.id == offer_id, Offer.seller_id == seller.id)
    )
    offer = result.scalar_one_or_none()

    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    if offer.status not in [OfferStatus.SUBMITTED, OfferStatus.OPEN]:
        raise HTTPException(status_code=400, detail="Cannot withdraw offer in current state")

    # Check if any reservations exist
    reservations = await db.execute(
        select(func.count()).select_from(Order).where(Order.offer_id == offer_id)
    )
    if reservations.scalar() > 0:
        raise HTTPException(status_code=400, detail="Cannot withdraw offer with active reservations")

    offer.status = OfferStatus.WITHDRAWN
    await db.commit()


@router.patch("/{offer_id}/capacity", response_model=OfferResponse)
async def update_offer_capacity(
    offer_id: UUID,
    request: CapacityUpdateRequest,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Update offer capacity (portions total)."""
    result = await db.execute(
        select(Offer).where(Offer.id == offer_id, Offer.seller_id == seller.id)
    )
    offer = result.scalar_one_or_none()

    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    if request.portions_total < offer.portions_reserved:
        raise HTTPException(status_code=400, detail="Cannot reduce capacity below reserved portions")

    if request.portions_total > seller.daily_capacity:
        raise HTTPException(status_code=400, detail="Portions exceed daily capacity")

    offer.portions_total = request.portions_total
    await db.commit()
    await db.refresh(offer)

    return OfferResponse.model_validate(offer)


@router.patch("/{offer_id}/status", response_model=OfferResponse)
async def update_offer_status(
    offer_id: UUID,
    status: str = Query(..., pattern="^(OPEN|ACCEPTED|BATCH_CONFIRMED|FULFILLED|WITHDRAWN|CANCELLED)$"),
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Update offer status."""
    result = await db.execute(
        select(Offer).where(Offer.id == offer_id, Offer.seller_id == seller.id)
    )
    offer = result.scalar_one_or_none()

    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")

    valid_transitions = {
        OfferStatus.SUBMITTED: [OfferStatus.OPEN, OfferStatus.WITHDRAWN],
        OfferStatus.OPEN: [OfferStatus.ACCEPTED, OfferStatus.BATCH_CONFIRMED, OfferStatus.WITHDRAWN, OfferStatus.EXPIRED],
        OfferStatus.ACCEPTED: [OfferStatus.BATCH_CONFIRMED, OfferStatus.CANCELLED],
        OfferStatus.BATCH_CONFIRMED: [OfferStatus.FULFILLED, OfferStatus.CANCELLED],
    }

    if offer.status not in valid_transitions or status not in valid_transitions[offer.status]:
        raise HTTPException(status_code=400, detail=f"Invalid status transition from {offer.status} to {status}")

    offer.status = status
    await db.commit()
    await db.refresh(offer)

    return OfferResponse.model_validate(offer)