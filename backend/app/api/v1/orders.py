from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from datetime import datetime, timezone
from app.core.dependencies import get_db, get_current_user, require_customer, require_verified_seller
from app.models.order import Order, OrderEvent, OrderStatus, FulfilmentMethod
from app.models.offer import Offer
from app.models.food_drop import FoodDrop
from app.models.user import User
from app.schemas.order import (
    OrderCreate,
    OrderStatusUpdate,
    OrderCancelRequest,
    OrderResponse,
    OrderDetailResponse,
    OrderEventResponse,
    OrderSellerView,
)
from app.schemas.common import PaginationParams, PaginatedResponse
from app.services.order_service import create_reservation, advance_order_status

router = APIRouter()


@router.post("", response_model=OrderDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    request: OrderCreate,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Create a reservation (idempotent)."""
    # Check idempotency
    existing = await db.execute(
        select(Order).where(Order.idempotency_key == request.idempotency_key)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Order with this idempotency key already exists")

    order = await create_reservation(db, user.id, request)
    return OrderDetailResponse.model_validate(order)


@router.get("/mine", response_model=PaginatedResponse[OrderResponse])
async def list_my_orders(
    params: PaginationParams = Depends(),
    status_filter: Optional[str] = Query(None),
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """List current user's orders."""
    query = select(Order).where(Order.customer_id == user.id)

    if status_filter:
        query = query.where(Order.status == status_filter)

    query = query.order_by(Order.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    orders = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Order).where(Order.customer_id == user.id)
    )
    total = total_result.scalar() or 0

    return PaginatedResponse.create(
        [OrderResponse.model_validate(o) for o in orders],
        total,
        params,
    )


@router.get("/{order_id}", response_model=OrderDetailResponse)
async def get_order(
    order_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Get order detail with timeline."""
    result = await db.execute(
        select(Order)
        .options(
            selectinload(Order.events),
            selectinload(Order.offer),
            selectinload(Order.food_drop),
        )
        .where(Order.id == order_id, Order.customer_id == user.id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return OrderDetailResponse.model_validate(order)


@router.post("/{order_id}/cancel", response_model=OrderDetailResponse)
async def cancel_order(
    order_id: UUID,
    request: OrderCancelRequest,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Cancel an order."""
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.customer_id == user.id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status not in [OrderStatus.RESERVED, OrderStatus.CONFIRMED, OrderStatus.PREPARING]:
        raise HTTPException(status_code=400, detail="Cannot cancel order in current state")

    order.status = OrderStatus.CANCELLED

    # Create event
    event = OrderEvent(
        order_id=order.id,
        previous_status=order.status,
        new_status=OrderStatus.CANCELLED,
        actor_id=user.id,
        notes=request.reason or "Cancelled by customer",
    )
    db.add(event)

    # Return portions to offer if applicable
    if order.offer_id:
        offer_result = await db.execute(select(Offer).where(Offer.id == order.offer_id))
        offer = offer_result.scalar_one_or_none()
        if offer:
            offer.portions_reserved = max(0, offer.portions_reserved - order.quantity)

    await db.commit()
    await db.refresh(order)

    return OrderDetailResponse.model_validate(order)


@router.post("/{order_id}/checkout", response_model=OrderDetailResponse)
async def simulate_checkout(
    order_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Simulate checkout (no real payment)."""
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.customer_id == user.id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != OrderStatus.RESERVED:
        raise HTTPException(status_code=400, detail="Order not in reservable state")

    # In a real implementation, this would integrate with payment gateway
    # For demo, just confirm the order
    order.status = OrderStatus.CONFIRMED

    event = OrderEvent(
        order_id=order.id,
        previous_status=OrderStatus.RESERVED,
        new_status=OrderStatus.CONFIRMED,
        actor_id=user.id,
        notes="Payment simulated - order confirmed",
    )
    db.add(event)

    await db.commit()
    await db.refresh(order)

    return OrderDetailResponse.model_validate(order)


# Seller endpoints
@router.get("/seller/me", response_model=PaginatedResponse[OrderSellerView])
async def list_seller_orders(
    params: PaginationParams = Depends(),
    status_filter: Optional[str] = Query(None),
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """List seller's orders."""
    query = select(Order).where(Order.seller_id == seller.id)

    if status_filter:
        query = query.where(Order.status == status_filter)

    query = query.order_by(Order.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    orders = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Order).where(Order.seller_id == seller.id)
    )
    total = total_result.scalar() or 0

    items = []
    for order in orders:
        items.append(OrderSellerView(
            id=order.id,
            code=f"GHS-{order.id.int % 10000:04d}",
            customer_name=order.customer.name if order.customer else "Unknown",
            dish=order.offer.cluster.dish.canonical_name if order.offer and order.offer.cluster else "Unknown",
            quantity=order.quantity,
            total=order.total_amount,
            status=order.status,
            fulfilment=order.fulfilment_method,
            day="Tomorrow",
            time="12:00 - 2:00 PM",
            created_at=order.created_at.isoformat(),
            source=order.source if hasattr(order, 'source') else "live",
            notes=order.notes,
        ))

    return PaginatedResponse.create(items, total, params)


@router.patch("/{order_id}/status", response_model=OrderDetailResponse)
async def update_order_status(
    order_id: UUID,
    request: OrderStatusUpdate,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Advance order status (seller only)."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.customer))
        .where(Order.id == order_id, Order.seller_id == seller.id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Validate transition
    valid_transitions = {
        OrderStatus.RESERVED: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
        OrderStatus.CONFIRMED: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
        OrderStatus.PREPARING: [OrderStatus.READY, OrderStatus.CANCELLED],
        OrderStatus.READY: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.READY_FOR_PICKUP, OrderStatus.CANCELLED],
        OrderStatus.OUT_FOR_DELIVERY: [OrderStatus.FULFILLED],
        OrderStatus.READY_FOR_PICKUP: [OrderStatus.FULFILLED],
    }

    if order.status not in valid_transitions or request.status not in valid_transitions[order.status]:
        raise HTTPException(status_code=400, detail=f"Invalid status transition from {order.status} to {request.status}")

    order = await advance_order_status(db, order, request.status, seller.user_id)
    return OrderDetailResponse.model_validate(order)