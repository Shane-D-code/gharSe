from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from datetime import datetime
from app.core.dependencies import get_db, get_current_user, require_customer, require_seller, require_verified_seller
from app.models.craving import Cluster, ClusterMember, ClusterStatus
from app.models.craving import Craving
from app.models.dish import Dish
from app.models.user import Area, User
from app.models.offer import Offer, OfferStatus
from app.schemas.cluster import (
    ClusterResponse,
    ClusterDetailResponse,
    ClusterSellerViewResponse,
    ClusterMemberResponse,
)
from app.schemas.common import PaginationParams, PaginatedResponse
from app.services.matching_service import find_matching_clusters_for_seller

router = APIRouter()


@router.get("", response_model=PaginatedResponse[ClusterResponse])
async def list_clusters(
    params: PaginationParams = Depends(),
    area_id: Optional[UUID] = Query(None),
    dish_id: Optional[UUID] = Query(None),
    cuisine: Optional[str] = Query(None),
    date_from: Optional[datetime] = Query(None),
    time_window: Optional[str] = Query(None),
    budget_min: Optional[int] = Query(None),
    budget_max: Optional[int] = Query(None),
    radius_km: Optional[float] = Query(None),
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """List demand clusters with filters."""
    query = select(Cluster).where(Cluster.status == ClusterStatus.GATHERING)

    if area_id:
        query = query.where(Cluster.area_id == area_id)
    if dish_id:
        query = query.where(Cluster.dish_id == dish_id)
    if cuisine:
        # Join with dish to filter by cuisine
        pass  # Simplified for now
    if date_from:
        query = query.where(Cluster.window_from >= date_from)
    if budget_min:
        query = query.where(Cluster.budget_p75 >= budget_min)
    if budget_max:
        query = query.where(Cluster.budget_p25 <= budget_max)

    query = query.order_by(Cluster.window_from).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    clusters = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Cluster).where(Cluster.status == ClusterStatus.GATHERING)
    )
    total = total_result.scalar() or 0

    # Enrich with dish and area info
    items = []
    for cluster in clusters:
        dish_result = await db.execute(select(Dish).where(Dish.id == cluster.dish_id))
        dish = dish_result.scalar_one_or_none()
        area_result = await db.execute(select(Area).where(Area.id == cluster.area_id))
        area = area_result.scalar_one_or_none()

        # Check if user has joined
        member_result = await db.execute(
            select(ClusterMember)
            .join(Craving, ClusterMember.craving_id == Craving.id)
            .where(ClusterMember.cluster_id == cluster.id, Craving.customer_id == user.id)
        )
        joined = member_result.scalar_one_or_none() is not None

        items.append(ClusterResponse(
            id=cluster.id,
            dish_id=cluster.dish_id,
            dish=dish.canonical_name if dish else "Unknown",
            cuisine=dish.cuisine if dish else "Unknown",
            area_id=cluster.area_id,
            area=area.name if area else "Unknown",
            window_from=cluster.window_from,
            window_to=cluster.window_to,
            budget_p25=cluster.budget_p25,
            budget_p75=cluster.budget_p75,
            customer_count=cluster.customer_count,
            total_portions=cluster.total_portions,
            status=cluster.status,
            created_at=cluster.created_at,
            updated_at=cluster.updated_at,
            members=[],
            joined=joined,
        ))

    return PaginatedResponse.create(items, total, params)


@router.post("/{cluster_id}/join", response_model=ClusterResponse)
async def join_cluster(
    cluster_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Join a demand cluster."""
    # Get user's active craving that matches this cluster
    cluster_result = await db.execute(select(Cluster).where(Cluster.id == cluster_id))
    cluster = cluster_result.scalar_one_or_none()

    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")

    if cluster.status != ClusterStatus.GATHERING:
        raise HTTPException(status_code=400, detail="Cluster is not accepting new members")

    # Find or create user's craving for this cluster
    craving_result = await db.execute(
        select(Craving).where(
            Craving.customer_id == user.id,
            Craving.dish_id == cluster.dish_id,
            Craving.status.in_(["POSTED", "CLUSTERED"]),
        )
    )
    craving = craving_result.scalar_one_or_none()

    if not craving:
        raise HTTPException(status_code=400, detail="No matching craving found to join this cluster")

    # Check if already a member
    existing = await db.execute(
        select(ClusterMember).where(
            ClusterMember.cluster_id == cluster_id,
            ClusterMember.craving_id == craving.id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Already a member of this cluster")

    # Add member
    member = ClusterMember(cluster_id=cluster_id, craving_id=craving.id)
    db.add(member)

    # Update cluster counts
    cluster.customer_count += 1
    cluster.total_portions += craving.portions or 1

    # Update craving status
    craving.status = CravingStatus.CLUSTERED
    craving.cluster_id = cluster_id

    await db.commit()
    await db.refresh(cluster)

    return await get_cluster_detail(cluster_id, user, db)


@router.post("/{cluster_id}/leave", response_model=ClusterResponse)
async def leave_cluster(
    cluster_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Leave a demand cluster."""
    result = await db.execute(
        select(ClusterMember)
        .join(Craving, ClusterMember.craving_id == Craving.id)
        .where(ClusterMember.cluster_id == cluster_id, Craving.customer_id == user.id)
    )
    member = result.scalar_one_or_none()

    if not member:
        raise HTTPException(status_code=404, detail="Not a member of this cluster")

    craving_result = await db.execute(select(Craving).where(Craving.id == member.craving_id))
    craving = craving_result.scalar_one_or_none()

    # Remove member
    await db.delete(member)

    # Update cluster counts
    cluster_result = await db.execute(select(Cluster).where(Cluster.id == cluster_id))
    cluster = cluster_result.scalar_one_or_none()
    if cluster:
        cluster.customer_count = max(0, cluster.customer_count - 1)
        cluster.total_portions = max(0, cluster.total_portions - (craving.portions or 1))

    # Update craving
    if craving:
        craving.status = CravingStatus.POSTED
        craving.cluster_id = None

    await db.commit()

    return await get_cluster_detail(cluster_id, user, db)


@router.get("/{cluster_id}", response_model=ClusterDetailResponse)
async def get_cluster_detail(
    cluster_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Get cluster detail (aggregated only)."""
    result = await db.execute(
        select(Cluster).options(selectinload(Cluster.dish)).where(Cluster.id == cluster_id)
    )
    cluster = result.scalar_one_or_none()

    if not cluster:
        raise HTTPException(status_code=404, detail="Cluster not found")

    # Get members (anonymized)
    member_result = await db.execute(
        select(ClusterMember)
        .join(Craving, ClusterMember.craving_id == Craving.id)
        .where(ClusterMember.cluster_id == cluster_id)
    )
    members = member_result.scalars().all()

    # Check if user has joined
    user_member = await db.execute(
        select(ClusterMember)
        .join(Craving, ClusterMember.craving_id == Craving.id)
        .where(ClusterMember.cluster_id == cluster_id, Craving.customer_id == user.id)
    )
    joined = user_member.scalar_one_or_none() is not None

    # Anonymize member names
    member_list = []
    for i, member in enumerate(members):
        member_list.append(ClusterMemberResponse(
            name=f"Neighbour {i+1}",
            tone=["coral", "mango", "sage", "berry", "peach"][i % 5],
        ))

    return ClusterDetailResponse(
        id=cluster.id,
        dish_id=cluster.dish_id,
        dish=cluster.dish.canonical_name if cluster.dish else "Unknown",
        cuisine=cluster.dish.cuisine if cluster.dish else "Unknown",
        area_id=cluster.area_id,
        area="Nearby",
        window_from=cluster.window_from,
        window_to=cluster.window_to,
        budget_p25=cluster.budget_p25,
        budget_p75=cluster.budget_p75,
        customer_count=cluster.customer_count,
        total_portions=cluster.total_portions,
        status=cluster.status,
        created_at=cluster.created_at,
        updated_at=cluster.updated_at,
        members=member_list,
        joined=joined,
    )


@router.get("/{cluster_id}/offers", response_model=List["OfferCustomerView"])
async def get_cluster_offers(
    cluster_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Get offers submitted for a cluster."""
    from app.schemas.offer import OfferCustomerView
    result = await db.execute(
        select(Offer)
        .where(Offer.cluster_id == cluster_id, Offer.status == OfferStatus.OPEN)
        .options(selectinload(Offer.seller))
    )
    offers = result.scalars().all()

    items = []
    for offer in offers:
        seller = offer.seller
        area_result = await db.execute(select(Area).where(Area.id == seller.area_id))
        area = area_result.scalar_one_or_none()

        items.append(OfferCustomerView(
            id=offer.id,
            chef_id=seller.id,
            chef_name=seller.kitchen_name,
            dish="Dish",  # Would come from cluster
            cuisine="Cuisine",
            description=offer.seller_note or "",
            price=offer.price_per_portion,
            portions=offer.portions_total - offer.portions_reserved,
            day="Tomorrow",
            time="12:00 - 2:00 PM",
            fulfilment=["delivery", "pickup"] if offer.delivery_eligible else ["pickup"],
            image="/placeholder.jpg",
            ingredients=offer.ingredients,
            allergens=offer.allergens,
            rating=float(seller.rating_average),
            review_count=0,
            verified=seller.verification_status == "APPROVED",
            distance_km=1.0,
            tags=[],
            kind=offer.kind,
            circle_id=offer.cluster_id,
            drop_id=None,
            created_at=offer.created_at.isoformat(),
        ))

    return items


# Seller view of clusters
@router.get("/seller/demand", response_model=PaginatedResponse[ClusterSellerViewResponse])
async def get_seller_demand(
    params: PaginationParams = Depends(),
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get ranked demand clusters for seller."""
    clusters = await find_matching_clusters_for_seller(db, seller)

    # Apply pagination
    total = len(clusters)
    items = clusters[params.offset:params.offset + params.limit]

    return PaginatedResponse.create(items, total, params)