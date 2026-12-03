from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from app.core.dependencies import get_db, get_current_user, require_verified_seller
from app.models.offer import Listing
from app.models.dish import Dish
from app.schemas.listing import ListingCreate, ListingUpdate, ListingResponse
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.post("", response_model=ListingResponse, status_code=status.HTTP_201_CREATED)
async def create_listing(
    request: ListingCreate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Create a new menu listing."""
    listing = Listing(
        seller_id=seller.id,
        dish_id=request.dish_id,
        name=request.name,
        description=request.description,
        price=request.price,
        photo_url=request.photo_url,
        ingredients=request.ingredients,
        allergens=request.allergens,
        daily_quantity=request.daily_quantity,
        recurring=request.recurring,
        active=True,
    )

    db.add(listing)
    await db.commit()
    await db.refresh(listing)

    return ListingResponse.model_validate(listing)


@router.get("", response_model=PaginatedResponse[ListingResponse])
async def list_listings(
    params: PaginationParams = Depends(),
    active: Optional[bool] = Query(None),
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """List seller's menu items."""
    query = select(Listing).where(Listing.seller_id == seller.id)

    if active is not None:
        query = query.where(Listing.active == active)

    query = query.order_by(Listing.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    listings = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Listing).where(Listing.seller_id == seller.id)
    )
    total = total_result.scalar() or 0

    return PaginatedResponse.create(
        [ListingResponse.model_validate(l) for l in listings],
        total,
        params,
    )


@router.get("/{listing_id}", response_model=ListingResponse)
async def get_listing(
    listing_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get listing detail."""
    result = await db.execute(
        select(Listing).where(Listing.id == listing_id, Listing.seller_id == seller.id)
    )
    listing = result.scalar_one_or_none()

    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    return ListingResponse.model_validate(listing)


@router.patch("/{listing_id}", response_model=ListingResponse)
async def update_listing(
    listing_id: UUID,
    request: ListingUpdate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Update a listing."""
    result = await db.execute(
        select(Listing).where(Listing.id == listing_id, Listing.seller_id == seller.id)
    )
    listing = result.scalar_one_or_none()

    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(listing, field, value)

    await db.commit()
    await db.refresh(listing)

    return ListingResponse.model_validate(listing)


@router.delete("/{listing_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_listing(
    listing_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Delete a listing."""
    result = await db.execute(
        select(Listing).where(Listing.id == listing_id, Listing.seller_id == seller.id)
    )
    listing = result.scalar_one_or_none()

    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    await db.delete(listing)
    await db.commit()