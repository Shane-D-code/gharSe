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

        cluster_cuisine = dish.cuisine.lower() if dish else ""
        seller_cuisines = [c.lower() for c in seller.cuisines]

        # Exact match
        if cluster_cuisine in seller_cuisines:
            return 1.0

        # Related cuisines
        cuisine_groups = {
            "north indian": ["punjabi", "mughlai", "awadhi"],
            "punjabi": ["north indian", "mughlai"],
            "bengali": [],
            "gujarati": [],
            "south indian": ["andhra", "tamil", "kerala"],
            "andhra": ["south indian", "telugu"],
            "hyderabadi": ["mughlai", "deccani"],
            "home-style": ["punjabi", "north indian", "gujarati"],
        }

        for seller_cuisine in seller_cuisines:
            if seller_cuisine in cuisine_groups.get(cluster_cuisine, []):
                return 0.7
            if cluster_cuisine in cuisine_groups.get(seller_cuisine, []):
                return 0.7

        return 0.3

    def _distance_score(self, seller: Seller, cluster: Cluster, seller_area: Area) -> float:
        """Score based on distance between seller and cluster area."""
        if not seller_area or not cluster.area:
            return 0.5

        # Use cluster area coordinates
        from app.models.user import Area
        cluster_area_result = self.db.execute(
            select(Area).where(Area.id == cluster.area_id)
        )
        cluster_area = cluster_area_result.scalar_one_or_none()

        if not cluster_area or not cluster_area.latitude or not cluster_area.longitude:
            return 0.5

        if not seller_area.latitude or not seller_area.longitude:
            return 0.5

        distance = haversine_distance(
            seller_area.latitude, seller_area.longitude,
            cluster_area.latitude, cluster_area.longitude,
        )

        if distance <= seller.service_radius_km:
            # Within service radius - score based on closeness
            return 1.0 - (distance / seller.service_radius_km) * 0.3
        else:
            # Outside service radius - heavily penalized
            return max(0.0, 0.5 - (distance - seller.service_radius_km) * 0.1)

    def _price_compatibility(self, seller: Seller, cluster: Cluster) -> float:
        """Score based on price compatibility with cluster budget."""
        if cluster.budget_p25 is None and cluster.budget_p75 is None:
            return 0.5

        # Seller's typical price (would come from their listings/offers)
        # For now, use a default
        seller_typical_price = 150  # TODO: Calculate from seller's actual prices

        budget_min = cluster.budget_p25 or 0
        budget_max = cluster.budget_p75 or float('inf')

        if seller_typical_price < budget_min:
            return 0.3  # Too cheap - might indicate low quality
        elif seller_typical_price > budget_max:
            return 0.2  # Too expensive
        else:
            # Within budget - score based on position in range
            range_size = budget_max - budget_min
            if range_size > 0:
                position = (seller_typical_price - budget_min) / range_size
                return 0.8 + (0.2 * (1 - abs(position - 0.5) * 2))
            return 0.9

    def _capacity_availability(self, seller: Seller, cluster: Cluster) -> float:
        """Score based on seller's available capacity."""
        # Current reserved portions for today
        # TODO: Calculate from actual offers/orders
        used_capacity = 0  # Placeholder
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

        # Get eligible sellers
        result = await self.db.execute(
            select(Seller)
            .options(selectinload(Seller.user))
            .where(
                Seller.verification_status == SellerVerificationStatus.APPROVED,
                Seller.is_suspended == False,
            )
        )
        sellers = result.scalars().all()

        # Get area for each seller
        from app.models.user import Area
        area_ids = [s.area_id for s in sellers if s.area_id]
        area_result = await self.db.execute(select(Area).where(Area.id.in_(area_ids)))
        areas = {a.id: a for a in area_result.scalars().all()}

        recommendations = []
        for seller in sellers:
            seller_area = areas.get(seller.area_id)

            # Calculate component scores
            cuisine_fit = self._cuisine_fit(seller, cluster, dish)
            distance_score = self._distance_score(seller, cluster, seller_area)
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

            # Build reasons
            reasons = []
            if cuisine_fit >= 0.7:
                reasons.append(f"Specializes in {dish.cuisine if dish else 'this cuisine'}")
            if distance_score >= 0.7:
                reasons.append("Located nearby")
            if price_compat >= 0.7:
                reasons.append("Price fits the budget")
            if capacity >= 0.7:
                reasons.append("Has capacity for this batch")
            if rating_rel >= 0.8:
                reasons.append(f"Highly rated ({seller.rating_average:.1f}/5)")

            reason_text = "; ".join(reasons) if reasons else "Good overall match"

            recommendations.append(ChefRecommendation(
                seller_id=str(seller.id),
                score=final_score,
                reasons=[reason_text],
                cuisine_fit=cuisine_fit,
                distance_score=distance_score,
                price_compatibility=price_compat,
                capacity_availability=capacity,
                rating_reliability=rating_rel,
                verification_freshness=ver_fresh,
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