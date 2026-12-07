from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from datetime import datetime
from app.core.dependencies import get_db, get_current_user, require_verified_seller
from app.models.offer import FoodDrop, FoodDropStatus
from app.models.user import Area, User
from app.schemas.listing import (
    FoodDropCreate,
    FoodDropUpdate,
    FoodDropResponse,
    FoodDropCustomerView,
)
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.post("", response_model=FoodDropResponse, status_code=status.HTTP_201_CREATED)
async def create_food_drop(
    request: FoodDropCreate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Create a new food drop."""
    drop = FoodDrop(
        seller_id=seller.id,
        listing_id=request.listing_id,
        batch_quantity=request.batch_quantity,
        reserved_quantity=0,
        price=request.price,
        reservation_deadline=request.reservation_deadline,
        fulfilment_window_from=request.fulfilment_window_from,
        fulfilment_window_to=request.fulfilment_window_to,
        minimum_batch=request.minimum_batch,
        status=FoodDropStatus.ACTIVE,
        description=request.description,
        cuisine=request.cuisine,
        photo_url=request.photo_url,
        ingredients=request.ingredients,
        allergens=request.allergens,
        delivery_eligible=request.delivery_eligible,
        pickup_point=request.pickup_point,
    )

    db.add(drop)
    await db.commit()
    await db.refresh(drop)

    return FoodDropResponse.model_validate(drop)


@router.get("", response_model=PaginatedResponse[FoodDropResponse])
async def list_food_drops(
    params: PaginationParams = Depends(),
    active: Optional[bool] = Query(None),
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """List seller's food drops."""
    query = select(FoodDrop).where(FoodDrop.seller_id == seller.id)

    if active is not None:
        query = query.where(FoodDrop.active == active)

    query = query.order_by(FoodDrop.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    drops = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(FoodDrop).where(FoodDrop.seller_id == seller.id)
    )
    total = total_result.scalar() or 0

    return PaginatedResponse.create(
        [FoodDropResponse.model_validate(d) for d in drops],
        total,
        params,
    )


@router.get("/{drop_id}", response_model=FoodDropResponse)
async def get_food_drop(
    drop_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get food drop detail."""
    result = await db.execute(
        select(FoodDrop).where(FoodDrop.id == drop_id, FoodDrop.seller_id == seller.id)
    )
    drop = result.scalar_one_or_none()

    if not drop:
        raise HTTPException(status_code=404, detail="Food drop not found")

    return FoodDropResponse.model_validate(drop)


@router.patch("/{drop_id}", response_model=FoodDropResponse)
async def update_food_drop(
    drop_id: UUID,
    request: FoodDropUpdate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Update a food drop."""
    result = await db.execute(
        select(FoodDrop).where(FoodDrop.id == drop_id, FoodDrop.seller_id == seller.id)
    )
    drop = result.scalar_one_or_none()

    if not drop:
        raise HTTPException(status_code=404, detail="Food drop not found")

    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(drop, field, value)

    await db.commit()
    await db.refresh(drop)

    return FoodDropResponse.model_validate(drop)


@router.post("/{drop_id}/toggle", response_model=FoodDropResponse)
async def toggle_food_drop(
    drop_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Toggle food drop active status."""
    result = await db.execute(
        select(FoodDrop).where(FoodDrop.id == drop_id, FoodDrop.seller_id == seller.id)
    )
    drop = result.scalar_one_or_none()

    if not drop:
        raise HTTPException(status_code=404, detail="Food drop not found")

    drop.active = not drop.active
    if drop.active:
        drop.status = FoodDropStatus.ACTIVE
    else:
        drop.status = FoodDropStatus.CANCELLED

    await db.commit()
    await db.refresh(drop)

    return FoodDropResponse.model_validate(drop)


# Customer view
@router.get("/customer/list", response_model=PaginatedResponse[FoodDropCustomerView])
async def list_active_food_drops(
    params: PaginationParams = Depends(),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List active food drops for customers."""
    query = select(FoodDrop).where(
        FoodDrop.active == True,
        FoodDrop.status == FoodDropStatus.ACTIVE,
        FoodDrop.reservation_deadline > datetime.now(),
    ).order_by(FoodDrop.created_at.desc()).offset(params.offset).limit(params.limit)

    result = await db.execute(query)
    drops = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(FoodDrop).where(
            FoodDrop.active == True,
            FoodDrop.status == FoodDropStatus.ACTIVE,
            FoodDrop.reservation_deadline > datetime.now(),
        )
    )
    total = total_result.scalar() or 0

    items = []
    for drop in drops:
        seller_result = await db.execute(
            select(__import__('app.models.seller', fromlist=['Seller']).Seller).where(
                __import__('app.models.seller', fromlist=['Seller']).Seller.id == drop.seller_id
            )
        )
        seller = seller_result.scalar_one_or_none()

        items.append(FoodDropCustomerView(
            id=drop.id,
            dish=drop.dish,
            image=drop.photo_url or "/placeholder.jpg",
            price=drop.price,
            total_portions=drop.batch_quantity,
            claimed=drop.reserved_quantity,
            preorder_by=drop.reservation_deadline.strftime("%b %d, %I:%M %p"),
            prep_window=f"{drop.fulfilment_window_from.strftime('%b %d, %I:%M %p')} - {drop.fulfilment_window_to.strftime('%I:%M %p')}",
            fulfilment=["delivery", "pickup"] if drop.delivery_eligible else ["pickup"],
            chef_id=drop.seller_id,
            active=drop.active,
            description=drop.description or "",
            cuisine=drop.cuisine or "",
            created_at=drop.created_at.isoformat(),
        ))

    return PaginatedResponse.create(items, total, params)