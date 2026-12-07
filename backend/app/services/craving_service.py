from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from datetime import date, time
from app.models.craving import Craving, CravingStatus
from app.models.dish import Dish
from app.ai.parser import parse_craving
from app.ai.embeddings import generate_craving_embedding
from app.ai.clustering import cluster_craving
from app.schemas.craving import CravingCreate


async def parse_craving_text(raw_text: str, timezone: str = "Asia/Kolkata") -> dict:
    """Parse raw craving text into structured data."""
    parsed = await parse_craving(raw_text, timezone)
    return parsed.model_dump()


async def create_craving_from_parsed(db: AsyncSession, customer_id: UUID, request: CravingCreate) -> Craving:
    """Create a craving from parsed/confirmed data."""
    # Resolve dish if dish_id not provided
    dish_id = request.dish_id
    if not dish_id and request.dish_text:
        dish_result = await db.execute(select(Dish).where(Dish.canonical_name.ilike(request.dish_text)))
        dish = dish_result.scalar_one_or_none()
        if dish:
            dish_id = dish.id

    craving = Craving(
        customer_id=customer_id,
        raw_text=request.raw_text,
        dish_id=dish_id,
        dish_text=request.dish_text,
        cuisine=request.cuisine,
        style=request.style,
        diet=request.diet,
        budget_min=request.budget_min,
        budget_max=request.budget_max,
        portions=request.portions,
        requested_date=request.requested_date,
        time_from=request.time_from,
        time_to=request.time_to,
        fulfilment=request.fulfilment,
        notes=request.notes,
        status=CravingStatus.POSTED,
    )

    db.add(craving)
    await db.flush()

    # Generate embedding if we have dish info
    if dish_id:
        dish_result = await db.execute(select(Dish).where(Dish.id == dish_id))
        dish = dish_result.scalar_one_or_none()
        if dish:
            embedding = await generate_craving_embedding(
                dish.canonical_name,
                dish.cuisine,
                "homemade",
            )
            craving.embedding = embedding

    # Determine area from user profile
    from app.models.user import User
    user_result = await db.execute(select(User).where(User.id == customer_id))
    user = user_result.scalar_one_or_none()
    area_id = user.area_id if user else None

    # Cluster the craving
    cluster = await cluster_craving(db, craving, area_id)

    await db.commit()
    await db.refresh(craving)

    return craving