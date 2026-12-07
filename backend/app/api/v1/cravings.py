from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from datetime import date
from app.core.dependencies import get_db, get_current_user, require_customer
from app.models.craving import Craving, CravingStatus
from app.models.dish import Dish
from app.models.user import Area, User
from app.schemas.craving import (
    CravingParseRequest,
    CravingParseResponse,
    CravingCreate,
    CravingUpdate,
    CravingResponse,
    CravingTrendingResponse,
)
from app.schemas.common import PaginationParams, PaginatedResponse
from app.services.craving_service import parse_craving, create_craving_from_parsed
from app.services.matching_service import find_matching_clusters_for_seller as find_matching_clusters

router = APIRouter()


@router.post("/parse", response_model=CravingParseResponse)
async def parse_craving_endpoint(
    request: CravingParseRequest,
    user: User = Depends(get_current_user),
):
    """Parse natural language craving text without saving."""
    parsed = await parse_craving(request.raw_text, request.timezone)
    return CravingParseResponse(**parsed.model_dump())


@router.post("", response_model=CravingResponse, status_code=status.HTTP_201_CREATED)
async def create_craving(
    request: CravingCreate,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Create a craving after user confirmation."""
    craving = await create_craving_from_parsed(db, user.id, request)
    return CravingResponse.model_validate(craving)


@router.get("/mine", response_model=PaginatedResponse[CravingResponse])
async def list_my_cravings(
    params: PaginationParams = Depends(),
    status_filter: Optional[str] = Query(None),
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """List current user's cravings."""
    query = select(Craving).where(Craving.customer_id == user.id)

    if status_filter:
        query = query.where(Craving.status == status_filter)

    query = query.order_by(Craving.created_at.desc()).offset(params.offset).limit(params.limit)

    result = await db.execute(query)
    cravings = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Craving).where(Craving.customer_id == user.id)
    )
    total = total_result.scalar() or 0

    return PaginatedResponse.create(
        [CravingResponse.model_validate(c) for c in cravings],
        total,
        params,
    )


@router.get("/trending", response_model=List[CravingTrendingResponse])
async def get_trending_cravings(
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    """Get trending cravings (anonymized)."""
    # Simplified: get most requested dishes from active clusters
    from app.models.craving import Cluster, ClusterStatus
    result = await db.execute(
        select(Cluster.dish_id, func.sum(Cluster.customer_count).label("total_requests"))
        .where(Cluster.status == ClusterStatus.GATHERING)
        .group_by(Cluster.dish_id)
        .order_by(func.sum(Cluster.customer_count).desc())
        .limit(limit)
    )
    trending = result.all()

    items = []
    for dish_id, count in trending:
        dish_result = await db.execute(select(Dish).where(Dish.id == dish_id))
        dish = dish_result.scalar_one_or_none()
        if dish:
            items.append(CravingTrendingResponse(
                dish=dish.canonical_name,
                cuisine=dish.cuisine,
                area="Nearby",
                count=count,
                avg_budget=dish.typical_price_min or 150,
            ))

    return items


@router.get("/{craving_id}", response_model=CravingResponse)
async def get_craving(
    craving_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific craving (ownership verified)."""
    result = await db.execute(
        select(Craving).where(Craving.id == craving_id, Craving.customer_id == user.id)
    )
    craving = result.scalar_one_or_none()

    if not craving:
        raise HTTPException(status_code=404, detail="Craving not found")

    return CravingResponse.model_validate(craving)


@router.patch("/{craving_id}", response_model=CravingResponse)
async def update_craving(
    craving_id: UUID,
    request: CravingUpdate,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Update a craving (only allowed in certain states)."""
    result = await db.execute(
        select(Craving).where(Craving.id == craving_id, Craving.customer_id == user.id)
    )
    craving = result.scalar_one_or_none()

    if not craving:
        raise HTTPException(status_code=404, detail="Craving not found")

    if craving.status not in [CravingStatus.DRAFT, CravingStatus.POSTED]:
        raise HTTPException(status_code=400, detail="Cannot update craving in current state")

    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(craving, field, value)

    await db.commit()
    await db.refresh(craving)

    return CravingResponse.model_validate(craving)


@router.delete("/{craving_id}", status_code=status.HTTP_204_NO_CONTENT)
async def cancel_craving(
    craving_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Cancel a craving."""
    result = await db.execute(
        select(Craving).where(Craving.id == craving_id, Craving.customer_id == user.id)
    )
    craving = result.scalar_one_or_none()

    if not craving:
        raise HTTPException(status_code=404, detail="Craving not found")

    if craving.status in [CravingStatus.FULFILLED, CravingStatus.CANCELLED]:
        raise HTTPException(status_code=400, detail="Cannot cancel craving in current state")

    craving.status = CravingStatus.CANCELLED
    await db.commit()