from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.models.craving import Cluster, ClusterStatus
from app.models.dish import Dish
from app.models.user import Area
from app.models.seller import Seller
from app.models.offer import Offer, OfferStatus
from app.schemas.cluster import ClusterSellerViewResponse
from app.ai.chef_recommender import recommend_chefs_for_cluster
from app.core.config import get_settings


async def find_matching_clusters_for_seller(db: AsyncSession, seller: Seller) -> List[ClusterSellerViewResponse]:
    """Find demand clusters suitable for a seller, ranked by recommendation."""
    # Get seller area
    from app.models.user import Area as AreaModel
    area_result = await db.execute(select(AreaModel).where(AreaModel.id == seller.area_id))
    seller_area = area_result.scalar_one_or_none()

    if not seller_area or not seller_area.latitude or not seller_area.longitude:
        return []

    # Find clusters in gathering status within service radius
    # Filter by area_id matching seller's area for now
    result = await db.execute(
        select(Cluster)
        .options(selectinload(Cluster.dish))
        .where(
            Cluster.status == ClusterStatus.GATHERING,
            Cluster.area_id == seller.area_id,
        )
        .limit(50)
    )
    clusters = result.scalars().all()

    # Get chef recommendations for each cluster
    recommendations = []
    for cluster in clusters:
        chef_recs = await recommend_chefs_for_cluster(db, cluster, limit=3)

        # Check if this seller is in the recommendations
        seller_in_rec = any(r.seller_id == str(seller.id) for r in chef_recs)

        if seller_in_rec:
            rec = chef_recs[0]  # Take the top recommendation for this seller

            # Get dish info
            dish = cluster.dish

            # Get area info
            area_result = await db.execute(select(AreaModel).where(AreaModel.id == cluster.area_id))
            area = area_result.scalar_one_or_none()

            recommendations.append(ClusterSellerViewResponse(
                id=cluster.id,
                dish=dish.canonical_name if dish else "Unknown",
                cuisine=dish.cuisine if dish else "Unknown",
                area=area.name if area else "Unknown",
                day=cluster.window_from.strftime("%A"),
                time=cluster.window_from.strftime("%I:%M %p"),
                estimated_requests=cluster.customer_count,
                target_portions=cluster.total_portions,
                confirmed_reservations=0,  # TODO: calculate from orders
                budget_p25=cluster.budget_p25,
                budget_p75=cluster.budget_p75,
                distance_km=0.5,  # TODO: calculate actual distance
                recommendation_score=rec.score,
                recommendation_reason=rec.reasons[0] if rec.reasons else "Good match",
                created_at=cluster.created_at,
                members=[],
            ))

    # Sort by recommendation score
    recommendations.sort(key=lambda x: x.recommendation_score, reverse=True)
    return recommendations