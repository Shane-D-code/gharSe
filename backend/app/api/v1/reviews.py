from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID
from typing import List
from app.core.dependencies import get_db, get_current_user, require_customer
from app.models.order import Review, Order, OrderStatus
from app.models.seller import Seller
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_review(
    order_id: UUID,
    rating: int,
    tags: List[str] = [],
    review_text: str = "",
    user: "User" = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Create a review for a fulfilled order."""
    if not 1 <= rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    # Check order exists and belongs to user
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.customer_id == user.id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.FULFILLED:
        raise HTTPException(status_code=400, detail="Can only review fulfilled orders")

    # Check if review already exists
    existing = await db.execute(select(Review).where(Review.order_id == order_id))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Review already exists for this order")

    review = Review(
        order_id=order_id,
        customer_id=user.id,
        seller_id=order.seller_id,
        rating=rating,
        tags=tags,
        review_text=review_text,
    )

    db.add(review)
    await db.commit()
    await db.refresh(review)

    # Update seller rating
    seller_result = await db.execute(select(Seller).where(Seller.id == order.seller_id))
    seller = seller_result.scalar_one_or_none()
    if seller:
        reviews_result = await db.execute(
            select(func.avg(Review.rating)).where(Review.seller_id == seller.id)
        )
        avg_rating = reviews_result.scalar() or 0
        seller.rating_average = round(float(avg_rating), 2)

        count_result = await db.execute(
            select(func.count()).select_from(Review).where(Review.seller_id == seller.id)
        )
        seller.review_count = count_result.scalar() or 0

        await db.commit()

    return {"id": str(review.id), "message": "Review created successfully"}


@router.get("/seller/{seller_id}", response_model=PaginatedResponse[dict])
async def get_seller_reviews(
    seller_id: UUID,
    params: PaginationParams = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """Get reviews for a seller."""
    result = await db.execute(
        select(Review)
        .where(Review.seller_id == seller_id)
        .order_by(Review.created_at.desc())
        .offset(params.offset)
        .limit(params.limit)
    )
    reviews = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Review).where(Review.seller_id == seller_id)
    )
    total = total_result.scalar() or 0

    items = []
    for review in reviews:
        items.append({
            "id": str(review.id),
            "rating": review.rating,
            "tags": review.tags,
            "review_text": review.review_text,
            "created_at": review.created_at.isoformat(),
        })

    return PaginatedResponse.create(items, total, params)