from typing import List, Dict, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.models.offer import Offer, OfferStatus, OfferKind
from app.models.craving import Cluster
from app.models.seller import Seller
from app.models.dish import Dish
from app.models.user import Area
from app.schemas.offer import OfferCustomerView


async def create_offer(db: AsyncSession, seller_id: UUID, request) -> Offer:
    """Create a new offer."""
    offer = Offer(
        seller_id=seller_id,
        cluster_id=request.cluster_id,
        craving_id=request.craving_id,
        price_per_portion=request.price_per_portion,
        portions_total=request.portions_total,
        portions_reserved=0,
        prep_ready_at=request.prep_ready_at,
        pickup_point=request.pickup_point,
        delivery_eligible=request.delivery_eligible,
        ingredients=request.ingredients,
        allergens=request.allergens,
        minimum_batch=request.minimum_batch,
        reservation_deadline=request.reservation_deadline,
        status=OfferStatus.OPEN,
        kind=request.kind if hasattr(request, 'kind') else OfferKind.DAILY,
        seller_note=request.seller_note,
    )

    db.add(offer)
    await db.commit()
    await db.refresh(offer)

    return offer


async def get_offers_for_customer(
    db: AsyncSession,
    customer_id: UUID,
    filters: Dict[str, Any],
) -> List[OfferCustomerView]:
    """Get offers for customer with filters."""
    query = select(Offer).options(
        selectinload(Offer.seller).selectinload(Seller.user),
        selectinload(Offer.cluster).selectinload(Cluster.dish),
    ).where(
        Offer.status == OfferStatus.OPEN,
        Offer.reservation_deadline > func.now(),
    )

    # Apply filters
    if filters.get("dish"):
        query = query.join(Cluster, Offer.cluster_id == Cluster.id).join(
            Dish, Cluster.dish_id == Dish.id
        ).where(Dish.canonical_name.ilike(f"%{filters['dish']}%"))

    if filters.get("cuisine"):
        query = query.join(Cluster, Offer.cluster_id == Cluster.id).join(
            Dish, Cluster.dish_id == Dish.id
        ).where(Dish.cuisine.ilike(f"%{filters['cuisine']}%"))

    if filters.get("kind"):
        query = query.where(Offer.kind == filters["kind"])

    if filters.get("budget_max"):
        query = query.where(Offer.price_per_portion <= filters["budget_max"])

    # Sort
    sort = filters.get("sort", "recommended")
    if sort == "price":
        query = query.order_by(Offer.price_per_portion.asc())
    elif sort == "rating":
        query = query.join(Seller, Offer.seller_id == Seller.id).order_by(Seller.rating_average.desc())
    elif sort == "earliest":
        query = query.order_by(Offer.prep_ready_at.asc())
    else:
        # Recommended: sort by rating and portions
        query = query.join(Seller, Offer.seller_id == Seller.id).order_by(
            Seller.rating_average.desc(), Offer.portions_total.desc()
        )

    result = await db.execute(query.limit(100))
    offers = result.scalars().all()

    # Build customer view
    items = []
    for offer in offers:
        seller = offer.seller
        cluster = offer.cluster
        dish = cluster.dish if cluster else None

        # Get area for distance
        area_result = await db.execute(select(Area).where(Area.id == seller.area_id))
        area = area_result.scalar_one_or_none()

        items.append(OfferCustomerView(
            id=offer.id,
            chef_id=seller.id,
            chef_name=seller.kitchen_name,
            dish=dish.canonical_name if dish else "Unknown Dish",
            cuisine=dish.cuisine if dish else "Unknown",
            description=offer.seller_note or "",
            price=offer.price_per_portion,
            portions=offer.portions_total - offer.portions_reserved,
            day=offer.prep_ready_at.strftime("%A"),
            time=offer.prep_ready_at.strftime("%I:%M %p"),
            fulfilment=["delivery", "pickup"] if offer.delivery_eligible else ["pickup"],
            image="/placeholder.jpg",  # TODO: actual image
            ingredients=offer.ingredients,
            allergens=offer.allergens,
            rating=float(seller.rating_average),
            review_count=0,  # TODO: calculate
            verified=seller.verification_status == "APPROVED",
            distance_km=1.0,  # TODO: calculate actual distance
            tags=[offer.kind],
            kind=offer.kind,
            circle_id=offer.cluster_id,
            drop_id=None,
            created_at=offer.created_at.isoformat(),
        ))

    return items