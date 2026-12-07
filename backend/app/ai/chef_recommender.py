from typing import List, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from sqlalchemy.orm import selectinload
from app.models.seller import Seller, SellerVerificationStatus
from app.models.craving import Cluster
from app.models.dish import Dish
from app.models.user import Area
from app.ai.schemas import ChefRecommendation
from app.utils.geo import haversine_distance
from app.core.config import get_settings


class ChefRecommender:
    """Recommend chefs for demand clusters."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.settings = get_settings()

    def _cuisine_fit(self, seller: Seller, cluster: Cluster, dish: Dish) -> float:
        """Score how well seller's cuisines match cluster dish."""
        if not seller.cuisines:
            return 0.3

        cluster_cuisine = (dish.cuisine or "").lower() if dish else ""
        seller_cuisines = [c.lower() for c in seller.cuisines]

        # Exact match
        if cluster_cuisine in seller_cuisines:
            return 1.0

        # Related cuisines mapping
        cuisine_groups = {
            "north indian": ["punjabi", "mughlai", "awadhi"],
            "punjabi": ["north indian", "mughlai"],
            "bengali": [],
            "gujarati": [],
            "south indian": ["andhra", "tamil", "kerala"],
            "andhra": ["south indian", "telugu"],
            "hyderabadi": ["mughlai", "deccani"],
            "home-style": ["punjabi", "north indian", "gujarati"],
            "mughlai": ["north indian", "punjabi"],
        }

        for seller_cuisine in seller_cuisines:
            # Exact cuisine group match
            if cluster_cuisine in cuisine_groups.get(seller_cuisine, []):
                return 0.9
            if seller_cuisine in cuisine_groups.get(cluster_cuisine, []):
                return 0.9

        return 0.3

    def _distance_score(self, seller: Seller, cluster: Cluster) -> float:
        """Score based on distance between seller and cluster area."""
        from app.models.user import Area

        # Get cluster area
        cluster_area_result = self.db.execute(
            select(Area).where(Area.id == cluster.area_id)
        )
        cluster_area = cluster_area_result.scalar_one_or_none()

        if not cluster_area or not cluster_area.latitude or not cluster_area.longitude:
            return 0.5

        # Get seller area
        seller_area_result = self.db.execute(
            select(Area).where(Area.id == seller.area_id)
        )
        seller_area = seller_area_result.scalar_one_or_none()

        if not seller_area or not seller_area.latitude or not seller_area.longitude:
            return 0.5

        distance = haversine_distance(
            seller_area.latitude, seller_area.longitude,
            cluster_area.latitude, cluster_area.longitude,
        )

        if distance <= seller.service_radius_km:
            # Within service radius - score based on closeness
            if seller.service_radius_km > 0:
                return max(0.0, 1.0 - (distance / seller.service_radius_km) * 0.3)
            return 1.0
        else:
            # Outside service radius - heavily penalized but not zero
            penalty = max(0.0, (distance - seller.service_radius_km) * 0.1)
            return max(0.0, 0.5 - penalty)

    def _price_compatibility(self, seller: Seller, cluster: Cluster) -> float:
        """Score based on price compatibility with cluster budget."""
        if cluster.budget_p25 is None and cluster.budget_p75 is None:
            return 0.5

        budget_min = cluster.budget_p25 or 0
        budget_max = cluster.budget_p75 or float('inf')

        # If budget range is very wide, give moderate score
        range_size = budget_max - budget_min
        if range_size <= 0:
            # Narrow budget - seller price needs to be right in the middle
            return 0.5

        # Check seller's typical price from their offers
        # Query the seller's average price from recent offers
        from app.models.offer import Offer
        price_result = self.db.execute(
            select(func.avg(Offer.price_per_portion))
            .where(Offer.seller_id == seller.id, Offer.status == "OPEN")
        )
        seller_typical_price = price_result.scalar_one_or_none()
        if seller_typical_price is None:
            seller_typical_price = 150  # Default fallback

        if seller_typical_price < budget_min * 0.8:
            # Much cheaper than budget - could indicate low quality
            return 0.3
        elif seller_typical_price > budget_max * 1.2:
            # Much more expensive than budget
            return 0.2
        else:
            # Within or near budget range
            position = (seller_typical_price - budget_min) / range_size
            position = max(0.0, min(1.0, position))  # Clamp to [0,1]
            # Score: higher when price is near the middle of the budget range
            return 0.5 + 0.3 * (1 - abs(position - 0.5) * 2)

    def _capacity_availability(self, seller: Seller, cluster: Cluster) -> float:
        """Score based on seller's available capacity."""
        used_capacity = seller.reserved_portions_today or 0
        available = seller.daily_capacity - used_capacity
        needed = cluster.total_portions

        if available >= needed:
            return 1.0
        elif available >= needed * 0.5:
            return 0.7
        elif available > 0:
            return 0.4
        return 0.1

    def _rating_reliability(self, seller: Seller) -> float:
        """Score based on rating and reliability."""
        rating_score = min(1.0, float(seller.rating_average) / 5.0)
        reliability_score = float(seller.reliability_score)
        return (rating_score + reliability_score) / 2

    def _verification_freshness(self, seller: Seller) -> float:
        """Score based on verification status and recency."""
        if seller.verification_status != "APPROVED":
            return 0.1

        # Recent verification gets higher score
        if seller.verified_at:
            days_since = (datetime.now() - seller.verified_at).days
            if days_since < 30:
                return 1.0
            elif days_since < 90:
                return 0.8
            elif days_since < 180:
                return 0.6
            return 0.4

        return 0.5

    async def recommend_chefs(self, cluster: Cluster, limit: int = 10) -> List[ChefRecommendation]:
        """Get recommended chefs for a cluster."""
        # Get dish info
        from app.models.dish import Dish
        dish_result = await self.db.execute(select(Dish).where(Dish.id == cluster.dish_id))
        dish = dish_result.scalar_one_or_none()

        # Get eligible sellers - only APPROVED, not suspended
        result = await self.db.execute(
            select(Seller)
            .options(selectinload(Seller.user))
            .where(
                Seller.verification_status == SellerVerificationStatus.APPROVED,
                Seller.is_suspended == False,
            )
        )
        sellers = result.scalars().all()

        # Get area info for all sellers
        from app.models.user import Area
        area_ids = [s.area_id for s in sellers if s.area_id]
        area_result = await self.db.execute(select(Area).where(Area.id.in_(area_ids)))
        areas = {a.id: a for a in area_result.scalars().all()}

        recommendations = []
        for seller in sellers:
            seller_area = areas.get(seller.area_id)

            # Calculate component scores
            cuisine_fit = self._cuisine_fit(seller, cluster, dish)
            distance_score = self._distance_score(seller, cluster)
            price_compat = self._price_compatibility(seller, cluster)
            capacity = self._capacity_availability(seller, cluster)
            rating_rel = self._rating_reliability(seller)
            ver_fresh = self._verification_freshness(seller)

            # Weighted final score
            final_score = (
                0.30 * cuisine_fit +
                0.20 * distance_score +
                0.15 * price_compat +
                0.15 * capacity +
                0.10 * rating_rel +
                0.10 * ver_fresh
            )

            # Build reasons (only include significant contributors)
            reasons = []
            if cuisine_fit >= 0.7:
                reasons.append(f"Specialises in {dish.cuisine if dish else 'this cuisine'}")
            if distance_score >= 0.7:
                reasons.append("Located nearby within service radius")
            if price_compat >= 0.7:
                reasons.append("Price fits the requested budget")
            if capacity >= 0.7:
                reasons.append("Has sufficient preparation capacity")
            if rating_rel >= 0.8:
                reasons.append(f"Highly rated ({seller.rating_average:.1f}/5)")
            if ver_fresh >= 0.8:
                reasons.append("Verified and recently checked")

            reason_text = "; ".join(reasons) if reasons else "Good overall match"

            recommendations.append(ChefRecommendation(
                seller_id=str(seller.id),
                score=round(final_score, 4),
                reasons=[reason_text],
                cuisine_fit=round(cuisine_fit, 4),
                distance_score=round(distance_score, 4),
                price_compatibility=round(price_compat, 4),
                capacity_availability=round(capacity, 4),
                rating_reliability=round(rating_rel, 4),
                verification_freshness=round(ver_fresh, 4),
            ))

        # Sort by score
        recommendations.sort(key=lambda x: x.score, reverse=True)
        return recommendations[:limit]


async def recommend_chefs_for_cluster(
    db: AsyncSession,
    cluster: Cluster,
    limit: int = 10,
) -> List[ChefRecommendation]:
    """Convenience function for chef recommendation."""
    recommender = ChefRecommender(db)
    return await recommender.recommend_chefs(cluster, limit)