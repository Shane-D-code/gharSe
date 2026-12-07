import asyncio
from typing import List, Optional
from functools import lru_cache
import hashlib

from sentence_transformers import SentenceTransformer
from app.ai.schemas import DishNormalizer
from app.core.config import get_settings


class EmbeddingService:
    """Service for generating text embeddings with dish normalization."""

    def __init__(self):
        self.settings = get_settings()
        self._model: Optional[SentenceTransformer] = None
        self._cache = {}
        self._dish_normalizer = DishNormalizer()
        # Cache key prefix for different model versions
        self._model_version = "e5-small-v1"

    @property
    def model(self) -> SentenceTransformer:
        """Lazy load the embedding model."""
        if self._model is None:
            try:
                self._model = SentenceTransformer(self.settings.EMBEDDING_MODEL)
            except Exception as e:
                # Fallback to a smaller model
                try:
                    self._model = SentenceTransformer("sentence-transformers/paraphrase-MiniLM-L6-v2")
                except Exception:
                    raise RuntimeError(f"Failed to load embedding model: {e}")
        return self._model

    def get_embedding_dim(self) -> int:
        return self.model.get_sentence_embedding_dimension()

    def _get_cache_key(self, text: str) -> str:
        """Generate a cache key for the text."""
        return hashlib.md5(text.encode("utf-8")).hexdigest()

    def generate_embedding(self, text: str) -> List[float]:
        """Generate embedding for a single text."""
        # Check cache
        cache_key = self._get_cache_key(text)
        if cache_key in self._cache:
            return self._cache[cache_key]

        # Normalize the text for more consistent embeddings
        normalized = DishNormalizer.normalize(text)

        # Generate embedding
        embedding = self.model.encode(normalized, normalize_embeddings=True).tolist()

        # Cache (simple LRU - limit to 1000 entries)
        if len(self._cache) >= 1000:
            # Remove oldest entry
            oldest_key = next(iter(self._cache))
            self._cache.pop(oldest_key)
        self._cache[cache_key] = embedding

        return embedding

    def generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts."""
        # Normalize all texts first
        normalized_texts = [DishNormalizer.normalize(t) for t in texts]
        embeddings = self.model.encode(
            normalized_texts, normalize_embeddings=True, batch_size=self.settings.EMBEDDING_BATCH_SIZE
        )
        return embeddings.tolist()

    def get_craving_embedding_text(self, dish: str, cuisine: str, style: str) -> str:
        """Create normalized text for craving embedding."""
        parts = []
        if dish:
            parts.append(self._dish_normalizer.normalize(dish).strip().lower())
        if cuisine:
            parts.append(cuisine.strip().lower())
        if style:
            parts.append(style.strip().lower())
        return " | ".join(parts) if parts else "unknown dish"


# Global instance
_embedding_service: Optional[EmbeddingService] = None


def get_embedding_service() -> EmbeddingService:
    global _embedding_service
    if _embedding_service is None:
        _embedding_service = EmbeddingService()
    return _embedding_service


async def generate_craving_embedding(dish: str, cuisine: str, style: str) -> List[float]:
    """Generate embedding for a craving."""
    service = get_embedding_service()
    text = service.get_craving_embedding_text(dish, cuisine, style)
    # Run in thread pool to avoid blocking
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, service.generate_embedding, text)


async def generate_craving_embeddings_batch(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for a batch of cravings."""
    service = get_embedding_service()
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, service.generate_embeddings_batch, texts)