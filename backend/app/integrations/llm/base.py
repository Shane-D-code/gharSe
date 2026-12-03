from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from app.ai.schemas import ParsedCraving


class LLMProvider(ABC):
    """Abstract base class for LLM providers."""

    @abstractmethod
    async def parse_craving(self, text: str, timezone: str) -> ParsedCraving:
        """Parse craving text into structured data."""
        pass

    @abstractmethod
    async def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding for text."""
        pass

    @abstractmethod
    async def close(self):
        """Close any connections."""
        pass


class LLMProviderFactory:
    """Factory for creating LLM provider instances."""

    _providers: Dict[str, type] = {}

    @classmethod
    def register(cls, name: str, provider_class: type):
        cls._providers[name] = provider_class

    @classmethod
    def create(cls, name: str, **kwargs) -> LLMProvider:
        if name not in cls._providers:
            raise ValueError(f"Unknown LLM provider: {name}")
        return cls._providers[name](**kwargs)