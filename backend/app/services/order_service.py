from typing import Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.models.order import Order, OrderEvent, OrderStatus, FulfilmentMethod
from app.models.offer import Offer, OfferStatus
from app.models.food_drop import FoodDrop
from app.models.user import User
from app.schemas.order import OrderCreate
from datetime import datetime, timezone


async def create_reservation(db: AsyncSession, customer_id: UUID, request: OrderCreate) -> Order:
    """Create a reservation with idempotency and inventory locking."""
    # Validate offer or food drop
    if request.offer_id:
        offer_result = await db.execute(
            select(Offer)
            .where(Offer.id == request.offer_id)
            .with_for_update()  # Lock the offer row
        )
        offer = offer_result.scalar_one_or_none()

        if not offer:
            raise ValueError("Offer not found")

        if offer.status != OfferStatus.OPEN:
            raise ValueError("Offer is not accepting reservations")

        if offer.reservation_deadline < datetime.now(timezone.utc):
            raise ValueError("Reservation deadline has passed")

        available = offer.portions_total - offer.portions_reserved
        if request.quantity > available:
            raise ValueError(f"Only {available} portions available")

        # Update offer
        offer.portions_reserved += request.quantity
        if offer.portions_reserved >= offer.portions_total:
            offer.status = OfferStatus.BATCH_CONFIRMED

        item_amount = offer.price_per_portion * request.quantity
        food_drop = None

    elif request.food_drop_id:
        drop_result = await db.execute(
            select(FoodDrop)
            .where(FoodDrop.id == request.food_drop_id)
            .with_for_update()
        )
        food_drop = drop_result.scalar_one_or_none()

        if not food_drop:
            raise ValueError("Food drop not found")

        if not food_drop.active:
            raise ValueError("Food drop is not active")

        if food_drop.reservation_deadline < datetime.now(timezone.utc):
            raise ValueError("Pre-order deadline has passed")

        available = food_drop.batch_quantity - food_drop.reserved_quantity
        if request.quantity > available:
            raise ValueError(f"Only {available} portions available")

        food_drop.reserved_quantity += request.quantity
        if food_drop.reserved_quantity >= food_drop.batch_quantity:
            food_drop.active = False

        item_amount = food_drop.price * request.quantity
        offer = None

    else:
        raise ValueError("Either offer_id or food_drop_id must be provided")

    # Determine fulfilment
    fulfilment = FulfilmentMethod(request.fulfilment_method)
    delivery_fee = 0 if fulfilment == FulfilmentMethod.PICKUP else 0  # Free for now
    platform_fee = 0  # Waived for demo

    total_amount = item_amount + delivery_fee + platform_fee

    # Generate pickup reference
    import random
    pickup_reference = f"GHS-{random.randint(100000, 999999)}"

    order = Order(
        customer_id=customer_id,
        seller_id=offer.seller_id if offer else food_drop.seller_id,
        offer_id=request.offer_id,
        food_drop_id=request.food_drop_id,
        quantity=request.quantity,
        item_amount=item_amount,
        platform_fee=platform_fee,
        delivery_fee=delivery_fee,
        total_amount=total_amount,
        fulfilment_method=fulfilment,
        pickup_reference=pickup_reference,
        status=OrderStatus.RESERVED,
        idempotency_key=request.idempotency_key,
    )

    db.add(order)
    await db.flush()

    # Create initial event
    event = OrderEvent(
        order_id=order.id,
        previous_status=None,
        new_status=OrderStatus.RESERVED,
        actor_id=customer_id,
        notes="Reservation created",
    )
    db.add(event)

    await db.commit()
    await db.refresh(order)

    return order


async def advance_order_status(
    db: AsyncSession,
    order: Order,
    new_status: str,
    actor_id: UUID,
) -> Order:
    """Advance order status and create event."""
    previous_status = order.status
    order.status = new_status

    event = OrderEvent(
        order_id=order.id,
        previous_status=previous_status,
        new_status=new_status,
        actor_id=actor_id,
        notes=f"Status changed from {previous_status} to {new_status}",
    )
    db.add(event)

    # If offer, update cluster reservation count
    if order.offer_id and new_status == OrderStatus.FULFILLED:
        offer_result = await db.execute(select(Offer).where(Offer.id == order.offer_id))
        offer = offer_result.scalar_one_or_none()
        if offer and offer.cluster_id:
            from app.models.craving import Cluster
            cluster_result = await db.execute(select(Cluster).where(Cluster.id == offer.cluster_id))
            cluster = cluster_result.scalar_one_or_none()
            if cluster:
                cluster.confirmed_reservations += order.quantity

    await db.commit()
    await db.refresh(order)

    return order