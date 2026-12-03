import asyncio
import uuid
from datetime import datetime, date, time, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.session import get_db_context
from app.models.user import User, Area, UserRole
from app.models.seller import Seller, SellerVerificationStatus
from app.models.dish import Dish, DishDiet
from app.models.craving import Craving, Cluster, ClusterMember, CravingStatus, ClusterStatus
from app.models.offer import Offer, OfferStatus, OfferKind, Listing, FoodDrop, FoodDropStatus
from app.models.order import Order, OrderEvent, OrderStatus, FulfilmentMethod, Review, Complaint
from app.ai.embeddings import get_embedding_service


async def seed_areas(db: AsyncSession):
    """Seed areas."""
    areas_data = [
        {"name": "Indiranagar", "city": "Bengaluru", "state": "Karnataka", "latitude": 12.9784, "longitude": 77.6408},
        {"name": "Koramangala", "city": "Bengaluru", "state": "Karnataka", "latitude": 12.9349, "longitude": 77.6108},
        {"name": "HSR Layout", "city": "Bengaluru", "state": "Karnataka", "latitude": 12.9082, "longitude": 77.6474},
        {"name": "Jayanagar", "city": "Bengaluru", "state": "Karnataka", "latitude": 12.9216, "longitude": 77.5937},
    ]

    for area_data in areas_data:
        existing = await db.execute(select(Area).where(Area.name == area_data["name"], Area.city == area_data["city"]))
        if not existing.scalar_one_or_none():
            area = Area(**area_data)
            db.add(area)

    await db.commit()
    print("✓ Areas seeded")


async def seed_dishes(db: AsyncSession):
    """Seed dish catalogue."""
    dishes_data = [
        {"canonical_name": "Rajma Chawal", "aliases": ["rajma", "rajma chawal", "rajma rice", "kidney bean"], "cuisine": "North Indian", "diet": DishDiet.VEG, "typical_price_min": 90, "typical_price_max": 150},
        {"canonical_name": "Paneer Paratha", "aliases": ["paneer paratha", "panner paratha", "paneer paranthas"], "cuisine": "Punjabi", "diet": DishDiet.VEG, "typical_price_min": 100, "typical_price_max": 160},
        {"canonical_name": "Aloo Paratha", "aliases": ["aloo paratha", "alu paratha", "potato paratha", "paratha"], "cuisine": "Punjabi", "diet": DishDiet.VEG, "typical_price_min": 70, "typical_price_max": 120},
        {"canonical_name": "Bengali Fish Curry", "aliases": ["bengali fish curry", "fish curry", "machher jhol", "macher jhol", "rohu"], "cuisine": "Bengali", "diet": DishDiet.NON_VEG, "typical_price_min": 150, "typical_price_max": 250},
        {"canonical_name": "Hyderabadi Biryani", "aliases": ["biryani", "biriyani", "hyderabadi biryani", "egg biryani"], "cuisine": "Hyderabadi", "diet": DishDiet.NON_VEG, "typical_price_min": 140, "typical_price_max": 220},
        {"canonical_name": "Kadhi Chawal", "aliases": ["kadhi", "kadhi chawal", "kadhi rice"], "cuisine": "Gujarati", "diet": DishDiet.VEG, "typical_price_min": 80, "typical_price_max": 130},
        {"canonical_name": "Andhra Veg Meal", "aliases": ["andhra", "andhra meals", "andhra meal", "south indian meal", "south indian"], "cuisine": "Andhra", "diet": DishDiet.VEG, "typical_price_min": 120, "typical_price_max": 180},
        {"canonical_name": "Dal Chawal", "aliases": ["dal", "dal chawal", "dal rice", "dal bhat", "ghar ka khana", "ghar ka khaana"], "cuisine": "Home-style", "diet": DishDiet.VEG, "typical_price_min": 70, "typical_price_max": 110},
        {"canonical_name": "Chole Bhature", "aliases": ["chole", "chole bhature", "chana", "bhature"], "cuisine": "Punjabi", "diet": DishDiet.VEG, "typical_price_min": 80, "typical_price_max": 130},
        {"canonical_name": "Paneer Butter Masala", "aliases": ["paneer butter masala", "paneer masala", "paneer"], "cuisine": "Punjabi", "diet": DishDiet.VEG, "typical_price_min": 120, "typical_price_max": 180},
    ]

    for dish_data in dishes_data:
        existing = await db.execute(select(Dish).where(Dish.canonical_name == dish_data["canonical_name"]))
        if not existing.scalar_one_or_none():
            dish = Dish(**dish_data)
            db.add(dish)

    await db.commit()
    print("✓ Dishes seeded")


async def seed_users(db: AsyncSession):
    """Seed demo users."""
    # Get area
    area_result = await db.execute(select(Area).where(Area.name == "Indiranagar"))
    area = area_result.scalar_one_or_none()

    users_data = [
        {
            "supabase_user_id": "demo-customer-ananya",
            "name": "Ananya Sharma",
            "email": "ananya@example.com",
            "phone": "+919845012345",
            "role": UserRole.CUSTOMER,
            "area_id": area.id if area else None,
            "dietary_preferences": ["Low oil on weekdays", "No beef"],
            "cuisine_preferences": ["North Indian", "Bengali", "Punjabi"],
            "is_active": True,
        },
        {
            "supabase_user_id": "demo-seller-sunita",
            "name": "Sunita Sharma",
            "email": "sunita@example.com",
            "phone": "+919845012346",
            "role": UserRole.SELLER,
            "area_id": area.id if area else None,
            "is_active": True,
        },
        {
            "supabase_user_id": "demo-admin",
            "name": "Admin User",
            "email": "admin@gharse.com",
            "phone": "+919845012347",
            "role": UserRole.ADMIN,
            "is_active": True,
        },
    ]

    for user_data in users_data:
        existing = await db.execute(select(User).where(User.supabase_user_id == user_data["supabase_user_id"]))
        if not existing.scalar_one_or_none():
            user = User(**user_data)
            db.add(user)

    await db.commit()
    print("✓ Users seeded")


async def seed_sellers(db: AsyncSession):
    """Seed demo sellers."""
    # Get seller user
    user_result = await db.execute(select(User).where(User.supabase_user_id == "demo-seller-sunita"))
    seller_user = user_result.scalar_one_or_none()

    area_result = await db.execute(select(Area).where(Area.name == "Indiranagar"))
    area = area_result.scalar_one_or_none()

    if seller_user and area:
        existing = await db.execute(select(Seller).where(Seller.user_id == seller_user.id))
        if not existing.scalar_one_or_none():
            seller = Seller(
                user_id=seller_user.id,
                kitchen_name="Maa's Rasoi",
                contact="Sunita Sharma",
                area_id=area.id,
                cuisines=["Punjabi", "North Indian", "Home-style"],
                daily_capacity=24,
                service_radius_km=3.0,
                fssai_number="FSSAI/123456",
                verification_status=SellerVerificationStatus.APPROVED,
                verified_at=datetime.now(timezone.utc),
                hygiene_declaration=True,
                rating_average=4.8,
                reliability_score=0.95,
                is_suspended=False,
            )
            db.add(seller)

    # Additional test sellers
    test_sellers = [
        {"kitchen_name": "Anita's Kitchen", "cuisines": ["Punjabi"], "rating": 4.7},
        {"kitchen_name": "Ritu's Tiffin", "cuisines": ["Punjabi", "Home-style"], "rating": 4.6},
        {"kitchen_name": "Bengola's Kitchen", "cuisines": ["Bengali"], "rating": 4.9},
        {"kitchen_name": "Sana's Biryani", "cuisines": ["Hyderabadi"], "rating": 4.8},
        {"kitchen_name": "Meera's Kitchen", "cuisines": ["Gujarati"], "rating": 4.7},
        {"kitchen_name": "Lakshmi's Rasoi", "cuisines": ["Andhra"], "rating": 4.9},
    ]

    for i, ts in enumerate(test_sellers):
        user_data = {
            "supabase_user_id": f"demo-seller-{i}",
            "name": ts["kitchen_name"].replace("'s Kitchen", "").replace("'s Tiffin", "").replace("'s Rasoi", "").replace("'s Biryani", "").replace("'s Kitchen", "").strip(),
            "email": f"seller{i}@example.com",
            "phone": f"+91984501235{i}",
            "role": UserRole.SELLER,
            "area_id": area.id if area else None,
            "is_active": True,
        }
        user_result = await db.execute(select(User).where(User.supabase_user_id == user_data["supabase_user_id"]))
        user = user_result.scalar_one_or_none()

        if not user:
            user = User(**user_data)
            db.add(user)
            await db.flush()

        existing = await db.execute(select(Seller).where(Seller.user_id == user.id))
        if not existing.scalar_one_or_none():
            seller = Seller(
                user_id=user.id,
                kitchen_name=ts["kitchen_name"],
                contact=user.name,
                area_id=area.id,
                cuisines=ts["cuisines"],
                daily_capacity=20,
                service_radius_km=3.0,
                verification_status=SellerVerificationStatus.APPROVED,
                verified_at=datetime.now(timezone.utc),
                hygiene_declaration=True,
                rating_average=ts["rating"],
                reliability_score=0.9,
                is_suspended=False,
            )
            db.add(seller)

    # Pending seller
    pending_user_data = {
        "supabase_user_id": "demo-seller-pending",
        "name": "Pending Chef",
        "email": "pending@example.com",
        "phone": "+919845012358",
        "role": UserRole.SELLER,
        "area_id": area.id if area else None,
        "is_active": True,
    }
    user_result = await db.execute(select(User).where(User.supabase_user_id == pending_user_data["supabase_user_id"]))
    user = user_result.scalar_one_or_none()
    if not user:
        user = User(**pending_user_data)
        db.add(user)
        await db.flush()

    existing = await db.execute(select(Seller).where(Seller.user_id == user.id))
    if not existing.scalar_one_or_none():
        seller = Seller(
            user_id=user.id,
            kitchen_name="Pending Kitchen",
            contact="Pending Chef",
            area_id=area.id,
            cuisines=["Home-style"],
            daily_capacity=12,
            service_radius_km=2.0,
            verification_status=SellerVerificationStatus.PENDING,
            hygiene_declaration=True,
            is_suspended=False,
        )
        db.add(seller)

    # Suspended seller
    suspended_user_data = {
        "supabase_user_id": "demo-seller-suspended",
        "name": "Suspended Chef",
        "email": "suspended@example.com",
        "phone": "+919845012359",
        "role": UserRole.SELLER,
        "area_id": area.id if area else None,
        "is_active": True,
    }
    user_result = await db.execute(select(User).where(User.supabase_user_id == suspended_user_data["supabase_user_id"]))
    user = user_result.scalar_one_or_none()
    if not user:
        user = User(**suspended_user_data)
        db.add(user)
        await db.flush()

    existing = await db.execute(select(Seller).where(Seller.user_id == user.id))
    if not existing.scalar_one_or_none():
        seller = Seller(
            user_id=user.id,
            kitchen_name="Suspended Kitchen",
            contact="Suspended Chef",
            area_id=area.id,
            cuisines=["North Indian"],
            daily_capacity=15,
            service_radius_km=2.0,
            verification_status=SellerVerificationStatus.SUSPENDED,
            is_suspended=True,
        )
        db.add(seller)

    await db.commit()
    print("✓ Sellers seeded")


async def seed_clusters_and_cravings(db: AsyncSession):
    """Seed demo clusters and cravings."""
    # Get dishes
    dish_names = ["Rajma Chawal", "Aloo Paratha", "Bengali Fish Curry", "Kadhi Chawal"]
    dish_map = {}
    for name in dish_names:
        result = await db.execute(select(Dish).where(Dish.canonical_name == name))
        dish = result.scalar_one_or_none()
        if dish:
            dish_map[name] = dish

    # Get area
    area_result = await db.execute(select(Area).where(Area.name == "Indiranagar"))
    area = area_result.scalar_one_or_none()

    # Get customer user
    user_result = await db.execute(select(User).where(User.supabase_user_id == "demo-customer-ananya"))
    customer = user_result.scalar_one_or_none()

    if not area or not customer:
        print("⚠ Skipping clusters - missing area or customer")
        return

    clusters_data = [
        {
            "dish": "Rajma Chawal",
            "customer_count": 12,
            "target_portions": 18,
            "confirmed_reservations": 3,
            "budget_p25": 100,
            "budget_p75": 150,
            "window_hours": (12, 14),
        },
        {
            "dish": "Aloo Paratha",
            "customer_count": 8,
            "target_portions": 15,
            "confirmed_reservations": 2,
            "budget_p25": 80,
            "budget_p75": 120,
            "window_hours": (8, 10),
        },
        {
            "dish": "Bengali Fish Curry",
            "customer_count": 5,
            "target_portions": 12,
            "confirmed_reservations": 1,
            "budget_p25": 150,
            "budget_p75": 200,
            "window_hours": (13, 15),
        },
        {
            "dish": "Kadhi Chawal",
            "customer_count": 6,
            "target_portions": 14,
            "confirmed_reservations": 2,
            "budget_p25": 90,
            "budget_p75": 130,
            "window_hours": (12, 14),
        },
    ]

    tomorrow = date.today() + timedelta(days=1)

    for cdata in clusters_data:
        dish = dish_map.get(cdata["dish"])
        if not dish:
            continue

        window_from = datetime.combine(tomorrow, time(cdata["window_hours"][0], 0))
        window_to = datetime.combine(tomorrow, time(cdata["window_hours"][1], 0))

        cluster = Cluster(
            dish_id=dish.id,
            area_id=area.id,
            window_from=window_from,
            window_to=window_to,
            budget_p25=cdata["budget_p25"],
            budget_p75=cdata["budget_p75"],
            customer_count=cdata["customer_count"],
            total_portions=cdata["target_portions"],
            status=ClusterStatus.GATHERING,
        )
        db.add(cluster)
        await db.flush()

        # Add some cravings as members
        for i in range(min(3, cdata["customer_count"])):
            craving = Craving(
                customer_id=customer.id,
                raw_text=f"I want homemade {cdata['dish'].lower()} tomorrow {('lunch' if cdata['window_hours'][0] >= 12 else 'breakfast')} under ₹{cdata['budget_p75']}",
                dish_id=dish.id,
                dish_text=cdata["dish"],
                cuisine=dish.cuisine,
                style="Homemade",
                diet=dish.diet.value,
                budget_max=cdata["budget_p75"],
                portions=1,
                requested_date=tomorrow,
                time_from=time(cdata["window_hours"][0], 0),
                time_to=time(cdata["window_hours"][1], 0),
                fulfilment="both",
                status=CravingStatus.CLUSTERED,
                cluster_id=cluster.id,
            )
            db.add(craving)
            await db.flush()

            member = ClusterMember(cluster_id=cluster.id, craving_id=craving.id)
            db.add(member)

    await db.commit()
    print("✓ Clusters and cravings seeded")


async def seed_offers(db: AsyncSession):
    """Seed demo offers."""
    # Get clusters
    cluster_result = await db.execute(select(Cluster).where(Cluster.status == ClusterStatus.GATHERING))
    clusters = cluster_result.scalars().all()

    # Get sellers
    seller_result = await db.execute(
        select(Seller).where(Seller.verification_status == SellerVerificationStatus.APPROVED)
    )
    sellers = seller_result.scalars().all()

    if not clusters or not sellers:
        print("⚠ Skipping offers - missing clusters or sellers")
        return

    # Create offers for each cluster
    for cluster in clusters:
        dish_result = await db.execute(select(Dish).where(Dish.id == cluster.dish_id))
        dish = dish_result.scalar_one_or_none()
        if not dish:
            continue

        # Each seller makes an offer for this cluster
        for i, seller in enumerate(sellers[:3]):  # Limit to 3 offers per cluster
            price = 110 + i * 5
            offer = Offer(
                seller_id=seller.id,
                cluster_id=cluster.id,
                price_per_portion=price,
                portions_total=12 - i * 2,
                portions_reserved=0,
                prep_ready_at=datetime.combine(cluster.window_from.date(), time(12, 0)) + timedelta(hours=1),
                pickup_point=f"{seller.kitchen_name} Kitchen",
                delivery_eligible=True,
                ingredients=dish.aliases[:5] if dish.aliases else [],
                allergens=[],
                minimum_batch=1,
                reservation_deadline=cluster.window_from - timedelta(hours=2),
                status=OfferStatus.OPEN,
                kind=OfferKind.DAILY,
                seller_note=f"Fresh {dish.canonical_name} batch for {cluster.window_from.strftime('%A')} lunch",
            )
            db.add(offer)

    await db.commit()
    print("✓ Offers seeded")


async def seed_orders(db: AsyncSession):
    """Seed demo orders."""
    # Get offers
    offer_result = await db.execute(select(Offer).where(Offer.status == OfferStatus.OPEN).limit(10))
    offers = offer_result.scalars().all()

    # Get customer
    user_result = await db.execute(select(User).where(User.supabase_user_id == "demo-customer-ananya"))
    customer = user_result.scalar_one_or_none()

    if not offers or not customer:
        print("⚠ Skipping orders - missing offers or customer")
        return

    statuses = [OrderStatus.RESERVED, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.FULFILLED]

    for i, offer in enumerate(offers):
        for j in range(2):  # 2 orders per offer
            status = statuses[j % len(statuses)]
            order = Order(
                customer_id=customer.id,
                seller_id=offer.seller_id,
                offer_id=offer.id,
                quantity=1,
                item_amount=offer.price_per_portion,
                platform_fee=0,
                delivery_fee=0,
                total_amount=offer.price_per_portion,
                fulfilment_method=FulfilmentMethod.DELIVERY if j % 2 == 0 else FulfilmentMethod.PICKUP,
                pickup_reference=f"GHS-{10000 + i * 10 + j}",
                status=status,
                idempotency_key=f"seed-{i}-{j}-{uuid.uuid4().hex[:8]}",
            )
            db.add(order)
            await db.flush()

            event = OrderEvent(
                order_id=order.id,
                previous_status=None,
                new_status=status,
                actor_id=customer.id if status == OrderStatus.RESERVED else offer.seller_id,
                notes=f"Order {status.lower()}",
            )
            db.add(event)

    await db.commit()
    print("✓ Orders seeded")


async def run_seed():
    """Run all seed functions."""
    async with get_db_context() as db:
        await seed_areas(db)
        await seed_dishes(db)
        await seed_users(db)
        await seed_sellers(db)
        await seed_clusters_and_cravings(db)
        await seed_offers(db)
        await seed_orders(db)
        print("\n✅ All seed data created successfully!")


if __name__ == "__main__":
    asyncio.run(run_seed())