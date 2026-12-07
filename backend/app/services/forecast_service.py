from typing import Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.models.order import Order, OrderStatus, Forecast
from app.models.offer import Offer, OfferStatus
from app.models.craving import Cluster, ClusterMember, Craving
from app.ai.schemas import ForecastInput, ForecastOutput
from app.ai.batch_forecaster import BatchForecaster
from datetime import datetime, timezone


async def calculate_forecast(db: AsyncSession, offer_id: UUID) -> Forecast:
    """Calculate a new forecast for an offer using the batch forecaster."""
    forecaster = BatchForecaster(db)
    
    # Get the offer with seller relationship
    offer_result = await db.execute(
        select(Offer).options(selectinload(Offer.seller)).where(Offer.id == offer_id)
    )
    offer = offer_result.scalar_one_or_none()

    if not offer:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Offer not found")

    # Get the seller
    seller = offer.seller

    if not seller:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Seller not found")

    # Check if a forecast already exists for this offer
    existing_result = await db.execute(select(Forecast).where(Forecast.offer_id == offer_id))
    existing_forecast = existing_result.scalar_one_or_none()

    if existing_forecast:
        # Recalculate and update
        return await forecaster.recalculate_forecast(offer_id)

    # Create new forecast with basic defaults
    forecast = Forecast(
        offer_id=offer_id,
        seller_id=seller.id,
        confirmed=0,
        pending=0,
        estimated_extra=0,
        suggested_quantity=0,
        range_low=0,
        range_high=0,
        confidence="LOW",
        inputs_json={},
    )

    db.add(forecast)
    await db.commit()
    await db.refresh(forecast)
    return forecast


async def recalculate_forecast(db: AsyncSession, offer_id: UUID) -> Forecast:
    """Recalculate an existing forecast for an offer."""
    # Use the batch forecaster to recalculate
    forecaster = BatchForecaster(db)
    return await forecaster.recalculate_forecast(offer_id)