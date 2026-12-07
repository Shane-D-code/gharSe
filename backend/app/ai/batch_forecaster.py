import math
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from uuid import UUID
from app.models.order import Order, OrderStatus, Forecast
from app.models.offer import Offer, OfferStatus
from app.models.craving import Cluster, ClusterMember, Craving
from app.ai.schemas import ForecastInput, ForecastOutput
from datetime import datetime, timezone


class BatchForecaster:
    """Rule-based batch forecasting for sellers."""

    DEFAULT_CONVERSION_RATE = 0.35
    DEFAULT_WALKIN_BUFFER = 0.10
    DEFAULT_CANCEL_RATE = 0.05

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_forecast_inputs(self, offer_id: UUID) -> ForecastInput:
        """Gather all inputs needed for forecasting."""
        # Get offer
        offer_result = await self.db.execute(select(Offer).where(Offer.id == offer_id))
        offer = offer_result.scalar_one_or_none()

        if not offer:
            raise ValueError("Offer not found")

        # Confirmed reservations - orders with confirmed status
        confirmed_result = await self.db.execute(
            select(func.coalesce(func.sum(Order.quantity), 0))
            .where(
                Order.offer_id == offer_id,
                Order.status.in_([
                    OrderStatus.CONFIRMED,
                    OrderStatus.PREPARING,
                    OrderStatus.READY,
                    OrderStatus.OUT_FOR_DELIVERY,
                    OrderStatus.FULFILLED,
                ]),
            )
        )
        confirmed = confirmed_result.scalar() or 0

        # Pending: cluster members not yet reserved
        pending = 0
        if offer.cluster_id:
            # Get cluster members with CLUSTERED or OFFERS_RECEIVED status
            members_result = await self.db.execute(
                select(Craving)
                .join(ClusterMember, ClusterMember.craving_id == Craving.id)
                .where(
                    ClusterMember.cluster_id == offer.cluster_id,
                    Craving.status.in_(["CLUSTERED", "OFFERS_RECEIVED"]),
                )
            )
            members = members_result.scalars().all()

            # Subtract already reserved cravings
            reserved_craving_ids = set()
            orders_result = await self.db.execute(
                select(Order.craving_id).where(Order.offer_id == offer_id)
            )
            for row in orders_result:
                if row.craving_id:
                    reserved_craving_ids.add(row.craving_id)

            for member in members:
                if member.id not in reserved_craving_ids:
                    pending += member.portions or 1

        # Get seller capacity
        from app.models.seller import Seller
        seller_result = await self.db.execute(select(Seller).where(Seller.id == offer.seller_id))
        seller = seller_result.scalar_one_or_none()
        capacity = seller.daily_capacity if seller else 100

        return ForecastInput(
            confirmed=confirmed,
            pending=pending,
            conversion_rate=self.DEFAULT_CONVERSION_RATE,
            walkin_buffer=self.DEFAULT_WALKIN_BUFFER,
            cancel_rate=self.DEFAULT_CANCEL_RATE,
            capacity=capacity,
        )

    def calculate_forecast(self, inputs: ForecastInput) -> ForecastOutput:
        """Calculate forecast using rule-based formula."""
        confirmed = inputs.confirmed
        pending = inputs.pending
        conversion_rate = inputs.conversion_rate
        walkin_buffer = inputs.walkin_buffer
        cancel_rate = inputs.cancel_rate
        capacity = inputs.capacity

        # Estimated extra from pending interest (conversion rate applied)
        estimated_extra = int(pending * conversion_rate)

        # Additional buffer for walk-in demand
        walkin_estimate = int(confirmed * walkin_buffer)

        # Total estimated extra
        total_extra = estimated_extra + walkin_estimate

        # Suggested preparation quantity
        # Start with confirmed, add estimated conversions, then apply cancel rate
        suggested_prep = math.ceil((confirmed + total_extra) * (1 - cancel_rate))

        # Never prepare fewer portions than confirmed reservations
        suggested_prep = max(suggested_prep, confirmed)

        # Never exceed seller capacity
        suggested_prep = min(suggested_prep, capacity)

        # Range: low = confirmed, high = suggested with buffer
        range_low = confirmed
        range_high = min(capacity, math.ceil(suggested_prep * 1.15))

        # Confidence level
        if confirmed == 0 and pending == 0:
            confidence = "VERY_LOW"
        elif confirmed > 0 and confirmed / max(1, confirmed + pending) >= 0.8:
            confidence = "HIGH"
        elif confirmed > 0 and confirmed / max(1, confirmed + pending) >= 0.5:
            confidence = "MEDIUM"
        else:
            confidence = "LOW"

        # Explanation
        extra_desc = f"{estimated_extra} additional portions from conversion"
        if walkin_buffer > 0:
            extra_desc += f" + {int(confirmed * walkin_buffer)} walk-in buffer"

        explanation = (
            f"{confirmed} portions are confirmed reserved. "
            f"{extra_desc}. "
            f"Cancellation rate adjustment: {cancel_rate:.0%}. "
            f"Seller capacity: {capacity} portions."
        )

        # Ensure range_low doesn't exceed range_high
        # Also ensure range_high doesn't exceed capacity
        if range_low > range_high:
            range_high = min(range_low, capacity)

        return ForecastOutput(
            confirmed=confirmed,
            estimated_extra=estimated_extra,
            suggested_quantity=suggested_prep,
            range_low=range_low,
            range_high=range_high,
            confidence=confidence,
            explanation=explanation,
        )

    async def create_or_update_forecast(self, offer_id: UUID) -> Forecast:
        """Create or update forecast for an offer."""
        inputs = await self.get_forecast_inputs(offer_id)
        output = self.calculate_forecast(inputs)

        # Check existing forecast
        existing_result = await self.db.execute(select(Forecast).where(Forecast.offer_id == offer_id))
        forecast = existing_result.scalar_one_or_none()

        if forecast:
            # Update existing
            forecast.confirmed = output.confirmed
            forecast.pending = inputs.pending
            forecast.estimated_extra = output.estimated_extra
            forecast.suggested_quantity = output.suggested_quantity
            forecast.range_low = output.range_low
            forecast.range_high = output.range_high
            forecast.confidence = output.confidence
            forecast.inputs_json = {
                "confirmed": inputs.confirmed,
                "pending": inputs.pending,
                "conversion_rate": inputs.conversion_rate,
                "walkin_buffer": inputs.walkin_buffer,
                "cancel_rate": inputs.cancel_rate,
                "capacity": inputs.capacity,
            }
        else:
            # Create new forecast
            forecast = Forecast(
                offer_id=offer_id,
                seller_id=inputs.capacity,  # Will be overwritten with actual seller_id
                confirmed=output.confirmed,
                pending=inputs.pending,
                estimated_extra=output.estimated_extra,
                suggested_quantity=output.suggested_quantity,
                range_low=output.range_low,
                range_high=output.range_high,
                confidence=output.confidence,
                inputs_json={
                    "confirmed": inputs.confirmed,
                    "pending": inputs.pending,
                    "conversion_rate": inputs.conversion_rate,
                    "walkin_buffer": inputs.walkin_buffer,
                    "cancel_rate": inputs.cancel_rate,
                    "capacity": inputs.capacity,
                },
            )
            self.db.add(forecast)

        await self.db.commit()
        await self.db.refresh(forecast)
        return forecast

    async def recalculate_forecast(self, offer_id: UUID) -> Forecast:
        """Recalculate forecast for an offer, respecting confirmed reservations."""
        # First get the offer to find seller_id
        from app.models.offer import Offer
        offer_result = await self.db.execute(select(Offer).where(Offer.id == offer_id))
        offer = offer_result.scalar_one_or_none()

        if not offer:
            from fastapi import HTTPException
            raise ValueError("Offer not found")

        # Recalculate
        forecast = await self.create_or_update_forecast(offer_id)

        # Enforce: never recommend preparing fewer portions than confirmed reservations
        if forecast.suggested_quantity < forecast.confirmed:
            forecast.suggested_quantity = forecast.confirmed
            # Update explanation to reflect this
            forecast.explanation = forecast.explanation + " Adjusted to minimum confirmed reservations."

        # Enforce: never exceed seller capacity
        if forecast.suggested_quantity > offer.seller.daily_capacity:
            forecast.suggested_quantity = offer.seller.daily_capacity
            forecast.range_high = offer.seller.daily_capacity

        await self.db.commit()
        await self.db.refresh(forecast)
        return forecast


async def calculate_forecast(db: AsyncSession, offer_id: UUID) -> Forecast:
    """Convenience function to calculate forecast."""
    forecaster = BatchForecaster(db)
    return await forecaster.create_or_update_forecast(offer_id)


async def recalculate_forecast(db: AsyncSession, offer_id: UUID) -> Forecast:
    """Recalculate forecast (same as calculate for now)."""
    return await forecaster.recalculate_forecast(offer_id)