import asyncio
from typing import List, Optional
from functools import lru_cache
from sentence_transformers import SentenceTransformer
from app.core.config import get_settings


class EmbeddingService:
    """Service for generating text embeddings."""

    def __init__(self):
        self.settings = get_settings()
        self._model: Optional[SentenceTransformer] = None
        self._cache = {}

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

    def generate_embedding(self, text: str) -> List[float]:
        """Generate embedding for a single text."""
        # Check cache
        cache_key = hash(text)
        if cache_key in self._cache:
            return self._cache[cache_key]

        # Generate embedding
        embedding = self.model.encode(text, normalize_embeddings=True).tolist()

        # Cache (simple LRU - limit to 1000 entries)
        if len(self._cache) >= 1000:
            # Remove oldest entry
            self._cache.pop(next(iter(self._cache)))
        self._cache[cache_key] = embedding

        return embedding

    def generate_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts."""
        embeddings = self.model.encode(texts, normalize_embeddings=True, batch_size=self.settings.EMBEDDING_BATCH_SIZE)
        return embeddings.tolist()

    def get_craving_embedding_text(self, dish: str, cuisine: str, style: str) -> str:
        """Create normalized text for craving embedding."""
        parts = []
        if dish:
            parts.append(dish.strip().lower())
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