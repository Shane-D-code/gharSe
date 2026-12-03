import math
from datetime import datetime, time, timedelta
from typing import List, Optional, Tuple
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from app.models.craving import Craving, Cluster, ClusterMember, ClusterStatus
from app.ai.semantic_matcher import find_semantic_matches
from app.ai.embeddings import get_embedding_service
from app.utils.geo import haversine_distance
from app.core.config import get_settings


class DemandClusteringService:
    """Cluster compatible cravings into demand circles."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.settings = get_settings()
        self.semantic_threshold = 0.75
        self.cluster_threshold = 0.70
        self.min_viable_portions = 5
        self.max_distance_km = 3.0
        self.min_time_overlap_minutes = 60

    def _diet_compatible(self, diet1: Optional[str], diet2: Optional[str]) -> bool:
        """Check if two diets are compatible."""
        if not diet1 or not diet2:
            return True
        diet1, diet2 = diet1.lower(), diet2.lower()
        # Same diet is compatible
        if diet1 == diet2:
            return True
        # Veg and vegan are compatible
        if diet1 in ("veg", "vegan") and diet2 in ("veg", "vegan"):
            return True
        # Non-veg is not compatible with veg/vegan
        if (diet1 == "non-veg" and diet2 in ("veg", "vegan")) or \
           (diet2 == "non-veg" and diet1 in ("veg", "vegan")):
            return False
        return True

    def _date_compatible(self, date1: Optional[datetime], date2: Optional[datetime]) -> bool:
        """Check if two dates are compatible (same day)."""
        if not date1 or not date2:
            return True
        return date1.date() == date2.date()

    def _time_overlap(self, t1_from: Optional[time], t1_to: Optional[time],
                      t2_from: Optional[time], t2_to: Optional[time]) -> float:
        """Calculate normalized time overlap (0-1)."""
        if not all([t1_from, t1_to, t2_from, t2_to]):
            return 0.5  # Unknown times get partial credit

        # Convert to minutes from midnight
        def to_minutes(t: time) -> int:
            return t.hour * 60 + t.minute

        start1, end1 = to_minutes(t1_from), to_minutes(t1_to)
        start2, end2 = to_minutes(t2_from), to_minutes(t2_to)

        # Handle overnight windows
        if end1 < start1:
            end1 += 24 * 60
        if end2 < start2:
            end2 += 24 * 60

        overlap_start = max(start1, start2)
        overlap_end = min(end1, end2)
        overlap = max(0, overlap_end - overlap_start)

        duration1 = end1 - start1
        duration2 = end2 - start2
        min_duration = min(duration1, duration2)

        if min_duration == 0:
            return 0.0

        return min(1.0, overlap / min_duration)

    def _distance_score(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance compatibility score (0-1)."""
        distance = haversine_distance(lat1, lon1, lat2, lon2)
        if distance <= self.max_distance_km:
            return 1.0 - (distance / self.max_distance_km) * 0.5
        return 0.0

    def _budget_overlap(self, b1_min: Optional[int], b1_max: Optional[int],
                        b2_min: Optional[int], b2_max: Optional[int]) -> bool:
        """Check if budget ranges overlap."""
        if b1_max is None and b1_min is None:
            return True
        if b2_max is None and b2_min is None:
            return True

        # Normalize ranges
        min1 = b1_min or 0
        max1 = b1_max or float('inf')
        min2 = b2_min or 0
        max2 = b2_max or float('inf')

        return max(min1, min2) <= min(max1, max2)

    def _calculate_combined_score(self, craving1: Craving, craving2: Craving,
                                  semantic_sim: float) -> float:
        """Calculate combined compatibility score."""
        # Time overlap
        time_ov = self._time_overlap(
            craving1.time_from, craving1.time_to,
            craving2.time_from, craving2.time_to,
        )

        # Distance (need area coordinates)
        dist_score = 0.5  # Default moderate score
        # In production, fetch area coordinates

        # Combined score
        combined = (
            0.6 * semantic_sim +
            0.2 * time_ov +
            0.2 * dist_score
        )

        return combined

    async def find_matching_clusters(self, craving: Craving) -> List[Tuple[Cluster, float]]:
        """Find existing clusters compatible with a craving."""
        # First, semantic search
        if craving.embedding:
            similar = await find_semantic_matches(
                self.db,
                craving.embedding,
                exclude_craving_id=craving.id,
                threshold=self.semantic_threshold,
                limit=50,
            )
        else:
            similar = []

        # Get candidate clusters from similar cravings
        cluster_ids = set()
        for similar_craving, _ in similar:
            if similar_craving.cluster_id:
                cluster_ids.add(similar_craving.cluster_id)

        if not cluster_ids:
            return []

        # Fetch clusters
        result = await self.db.execute(
            select(Cluster).where(
                Cluster.id.in_(cluster_ids),
                Cluster.status == ClusterStatus.GATHERING,
            )
        )
        clusters = result.scalars().all()

        # Score each cluster
        scored_clusters = []
        for cluster in clusters:
            # Get a representative craving from cluster
            member_result = await self.db.execute(
                select(Craving)
                .join(ClusterMember, ClusterMember.craving_id == Craving.id)
                .where(ClusterMember.cluster_id == cluster.id)
                .limit(1)
            )
            rep_craving = member_result.scalar_one_or_none()

            if not rep_craving:
                continue

            # Hard filters
            if not self._diet_compatible(craving.diet, rep_craving.diet):
                continue
            if not self._date_compatible(craving.requested_date, rep_craving.requested_date):
                continue
            if not self._budget_overlap(craving.budget_min, craving.budget_max,
                                        rep_craving.budget_min, rep_craving.budget_max):
                continue

            time_ov = self._time_overlap(
                craving.time_from, craving.time_to,
                rep_craving.time_from, rep_craving.time_to,
            )
            if time_ov * 60 < self.min_time_overlap_minutes:
                continue

            # Calculate semantic similarity with cluster centroid
            # For simplicity, use rep_craving
            semantic_sim = 0.7  # Placeholder - would compute actual similarity

            combined = self._calculate_combined_score(craving, rep_craving, semantic_sim)

            if combined >= self.cluster_threshold:
                scored_clusters.append((cluster, combined))

        # Sort by score
        scored_clusters.sort(key=lambda x: x[1], reverse=True)
        return scored_clusters

    async def create_cluster(self, craving: Craving, area_id: UUID) -> Cluster:
        """Create a new cluster from a craving."""
        # Get dish info
        from app.models.dish import Dish
        dish_result = await self.db.execute(select(Dish).where(Dish.id == craving.dish_id))
        dish = dish_result.scalar_one_or_none()

        # Get area
        from app.models.user import Area
        area_result = await self.db.execute(select(Area).where(Area.id == area_id))
        area = area_result.scalar_one_or_none()

        # Calculate window
        window_from = datetime.combine(craving.requested_date or datetime.now().date(),
                                       craving.time_from or time(12, 0))
        window_to = datetime.combine(craving.requested_date or datetime.now().date(),
                                     craving.time_to or time(14, 0))

        # Budget percentiles
        budget_min = craving.budget_min or (dish.typical_price_min if dish else 100)
        budget_max = craving.budget_max or (dish.typical_price_max if dish else 200)

        cluster = Cluster(
            dish_id=craving.dish_id,
            area_id=area_id,
            window_from=window_from,
            window_to=window_to,
            budget_p25=budget_min,
            budget_p75=budget_max,
            customer_count=1,
            total_portions=craving.portions or 1,
            status=ClusterStatus.GATHERING,
        )

        self.db.add(cluster)
        await self.db.flush()

        # Add craving as member
        member = ClusterMember(cluster_id=cluster.id, craving_id=craving.id)
        self.db.add(member)

        # Update craving
        craving.status = "CLUSTERED"
        craving.cluster_id = cluster.id

        await self.db.commit()
        await self.db.refresh(cluster)

        return cluster

    async def add_to_cluster(self, cluster: Cluster, craving: Craving) -> ClusterMember:
        """Add a craving to an existing cluster."""
        # Check if already member
        existing = await self.db.execute(
            select(ClusterMember).where(
                ClusterMember.cluster_id == cluster.id,
                ClusterMember.craving_id == craving.id,
            )
        )
        if existing.scalar_one_or_none():
            raise ValueError("Craving already in cluster")

        member = ClusterMember(cluster_id=cluster.id, craving_id=craving.id)
        self.db.add(member)

        # Update cluster aggregates
        cluster.customer_count += 1
        cluster.total_portions += craving.portions or 1

        # Update budget percentiles (simplified)
        if craving.budget_max:
            cluster.budget_p75 = max(cluster.budget_p75 or 0, craving.budget_max)
        if craving.budget_min:
            cluster.budget_p25 = min(cluster.budget_p25 or float('inf'), craving.budget_min)

        # Update craving
        craving.status = "CLUSTERED"
        craving.cluster_id = cluster.id

        await self.db.commit()
        await self.db.refresh(cluster)

        return member


async def cluster_craving(db: AsyncSession, craving: Craving, area_id: UUID) -> Cluster:
    """Main entry point: cluster a craving or create new cluster."""
    service = DemandClusteringService(db)

    # Try to find matching cluster
    matches = await service.find_matching_clusters(craving)

    if matches:
        cluster, score = matches[0]
        await service.add_to_cluster(cluster, craving)
        return cluster

    # Create new cluster
    return await service.create_cluster(craving, area_id)