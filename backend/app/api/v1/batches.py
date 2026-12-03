from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List
from app.core.dependencies import get_db, get_current_user, require_verified_seller
from app.models.order import Forecast
from app.models.offer import Offer
from app.schemas.forecast import (
    BatchRecommendationResponse,
    BatchPlanResponse,
    BatchConfirmRequest,
)
from app.services.forecast_service import calculate_forecast, recalculate_forecast

router = APIRouter()


@router.get("/seller/me", response_model=List[BatchPlanResponse])
async def list_my_batches(
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """List seller's batch plans (forecasts)."""
    result = await db.execute(
        select(Forecast)
        .options(selectinload(Forecast.offer))
        .where(Forecast.seller_id == seller.id)
        .order_by(Forecast.created_at.desc())
    )
    forecasts = result.scalars().all()

    items = []
    for forecast in forecasts:
        items.append(BatchPlanResponse(
            id=forecast.id,
            dish=forecast.offer.cluster.dish.canonical_name if forecast.offer and forecast.offer.cluster else "Unknown",
            image="/placeholder.jpg",
            day="Tomorrow",
            time="Lunch",
            confirmed_portions=forecast.confirmed,
            suggested_qty=forecast.suggested_quantity,
            final_qty=forecast.accepted_quantity,
            status="confirmed" if forecast.accepted_quantity else "suggested",
            ingredients=[],
            created_at=forecast.created_at.isoformat(),
        ))

    return items


@router.get("/offers/{offer_id}/forecast", response_model=BatchRecommendationResponse)
async def get_offer_forecast(
    offer_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Get forecast for an offer."""
    result = await db.execute(
        select(Forecast).where(Forecast.offer_id == offer_id)
    )
    forecast = result.scalar_one_or_none()

    if not forecast:
        # Calculate new forecast
        forecast = await calculate_forecast(db, offer_id)

    return BatchRecommendationResponse(
        confirmed_portions=forecast.confirmed,
        suggested_qty=forecast.suggested_quantity,
        suggested_min=forecast.range_low,
        suggested_max=forecast.range_high,
        buffer=forecast.estimated_extra,
        fill_rate=0,  # Calculate based on target
        ingredients=[],
        prep_checklist=[],
        packaging_checklist=[],
        schedule=[],
        risk_label="Cook to demand",
        explanation="Forecast based on current reservations and historical patterns.",
    )


@router.post("/offers/{offer_id}/forecast/recalculate", response_model=BatchRecommendationResponse)
async def recalculate_offer_forecast(
    offer_id: UUID,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Recalculate forecast for an offer."""
    forecast = await recalculate_forecast(db, offer_id)

    return BatchRecommendationResponse(
        confirmed_portions=forecast.confirmed,
        suggested_qty=forecast.suggested_quantity,
        suggested_min=forecast.range_low,
        suggested_max=forecast.range_high,
        buffer=forecast.estimated_extra,
        fill_rate=0,
        ingredients=[],
        prep_checklist=[],
        packaging_checklist=[],
        schedule=[],
        risk_label="Cook to demand",
        explanation="Recalculated forecast based on current reservations.",
    )


@router.post("/{batch_id}/confirm", response_model=BatchPlanResponse)
async def confirm_batch(
    batch_id: UUID,
    request: BatchConfirmRequest,
    seller: "Seller" = Depends(require_verified_seller),
    db: AsyncSession = Depends(get_db),
):
    """Confirm batch quantity."""
    result = await db.execute(
        select(Forecast).where(Forecast.id == batch_id, Forecast.seller_id == seller.id)
    )
    forecast = result.scalar_one_or_none()

    if not forecast:
        raise HTTPException(status_code=404, detail="Batch not found")

    if request.quantity < forecast.confirmed:
        raise HTTPException(status_code=400, detail="Cannot confirm quantity below confirmed reservations")

    if request.quantity > seller.daily_capacity:
        raise HTTPException(status_code=400, detail="Quantity exceeds daily capacity")

    forecast.accepted_quantity = request.quantity
    forecast.accepted_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(forecast)

    return BatchPlanResponse(
        id=forecast.id,
        dish=forecast.offer.cluster.dish.canonical_name if forecast.offer and forecast.offer.cluster else "Unknown",
        image="/placeholder.jpg",
        day="Tomorrow",
        time="Lunch",
        confirmed_portions=forecast.confirmed,
        suggested_qty=forecast.suggested_quantity,
        final_qty=forecast.accepted_quantity,
        status="confirmed",
        ingredients=[],
        created_at=forecast.created_at.isoformat(),
    )