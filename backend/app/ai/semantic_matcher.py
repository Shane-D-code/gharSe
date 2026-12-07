from typing import List, Optional, Tuple
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from pgvector.sqlalchemy import Vector
from app.ai.embeddings import get_embedding_service
from app.models.craving import Craving
from app.core.config import get_settings


class SemanticMatcher:
    """Find similar cravings using vector similarity."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.settings = get_settings()
        self.similarity_threshold = 0.75

    async def find_similar(
        self,
        embedding: List[float],
        exclude_craving_id: Optional[UUID] = None,
        limit: int = 20,
    ) -> List[Craving]:
        """Find cravings with similar embeddings."""
        query = select(Craving).where(
            Craving.embedding.is_not(None),
            Craving.status.in_(["POSTED", "CLUSTERED", "OFFERS_RECEIVED"]),
        )

        if exclude_craving_id:
            query = query.where(Craving.id != exclude_craving_id)

        # Use pgvector cosine similarity
        # cosine_similarity = 1 - cosine_distance
        similarity_expr = 1 - Craving.embedding.cosine_distance(embedding)
        query = query.where(similarity_expr >= self.similarity_threshold)
        query = query.order_by(similarity_expr.desc()).limit(limit)

        result = await self.db.execute(query)
        return result.scalars().all()

    async def find_similar_with_scores(
        self,
        embedding: List[float],
        exclude_craving_id: Optional[UUID] = None,
        limit: int = 20,
    ) -> List[tuple[Craving, float]]:
        """Find similar cravings with similarity scores."""
        similarity_expr = 1 - Craving.embedding.cosine_distance(embedding)

        query = select(Craving, similarity_expr.label("similarity")).where(
            Craving.embedding.is_not(None),
            Craving.status.in_(["POSTED", "CLUSTERED", "OFFERS_RECEIVED"]),
            similarity_expr >= self.similarity_threshold,
        )

        if exclude_craving_id:
            query = query.where(Craving.id != exclude_craving_id)

        query = query.order_by(similarity_expr.desc()).limit(limit)

        result = await self.db.execute(query)
        return [(row.Craving, float(row.similarity)) for row in result.all()]


async def find_semantic_matches(
    db: AsyncSession,
    embedding: List[float],
    exclude_craving_id: Optional[UUID] = None,
    threshold: float = 0.75,
    limit: int = 20,
) -> List[tuple[Craving, float]]:
    """Convenience function for semantic matching."""
    matcher = SemanticMatcher(db)
    matcher.similarity_threshold = threshold
    return await matcher.find_similar_with_scores(embedding, exclude_craving_id, limit)