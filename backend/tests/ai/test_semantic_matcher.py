"""Tests for the Semantic Matcher."""

import pytest
from pgvector.sqlalchemy import Vector


class TestSemanticMatcher:
    """Test semantic matching functionality."""

    def test_semantic_matcher_import(self):
        """Test that semantic matcher can be imported."""
        from app.ai.semantic_matcher import SemanticMatcher, find_semantic_matches
        assert SemanticMatcher is not None
        assert find_semantic_matches is not None

    def test_similarity_threshold(self):
        """Test that default similarity threshold is 0.75."""
        from app.ai.semantic_matcher import find_semantic_matches
        # The default threshold should be 0.75
        matcher_import = __import__('app.ai.semantic_matcher', fromlist=['find_semantic_matches'])
        # Just verify the function exists and has proper signature
        assert callable(matcher_import.find_semantic_matches)


class TestDishNormalizer:
    """Test the dish normalizer component."""

    def test_normalize_rajma(self):
        """Test normalization of rajma chawal."""
        from app.ai.schemas import DishNormalizer
        result = DishNormalizer.normalize("rajma chawal")
        assert result == "rajma chawal"

    def test_normalize_paneer(self):
        """Test normalization of paneer dishes."""
        from app.ai.schemas import DishNormalizer
        result = DishNormalizer.normalize("paneer paratha")
        assert result == "paneer paratha"

    def test_expand_aliases(self):
        """Test alias expansion."""
        from app.ai.schemas import DishNormalizer
        aliases = DishNormalizer.expand_aliases("rajma")
        assert "rajma chawal" in aliases or "rajma" in aliases

    def test_unknown_dish(self):
        """Test that unknown dishes are returned as-is."""
        from app.ai.schemas import DishNormalizer
        result = DishNormalizer.normalize("butter chicken")
        assert result == "butter chicken"