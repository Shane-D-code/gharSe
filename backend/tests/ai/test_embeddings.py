"""Tests for the Embeddings and Dish Normalizer."""

import uuid
import pytest
from app.ai.schemas import DishNormalizer, EmbeddingRequest, EmbeddingResponse, SemanticMatchResult
from app.schemas.craving import CravingParseRequest, CravingParseResponse


class TestDishNormalizer:
    """Test the dish normalizer component."""

    def test_normalize_rajma(self):
        """Test normalization of rajma chawal."""
        result = DishNormalizer.normalize("rajma chawal")
        assert result == "rajma chawal"

    def test_normalize_paneer(self):
        """Test normalization of paneer dishes."""
        result = DishNormalizer.normalize("paneer paratha")
        assert result == "paneer paratha"

    def test_normalize_aloo(self):
        """Test normalization of aloo paratha."""
        result = DishNormalizer.normalize("aloo paratha")
        assert result == "aloo paratha"

    def test_normalize_dal(self):
        """Test normalization of dal chawal."""
        result = DishNormalizer.normalize("dal chawal")
        assert result == "dal chawal"

    def test_normalize_chole(self):
        """Test normalization of chole bhature."""
        result = DishNormalizer.normalize("chole bhature")
        assert result == "chole bhature"

    def test_expand_aliases(self):
        """Test alias expansion."""
        aliases = DishNormalizer.expand_aliases("rajma")
        assert isinstance(aliases, list)
        assert len(aliases) > 0

    def test_unknown_dish(self):
        """Test that unknown dishes are returned as-is."""
        result = DishNormalizer.normalize("butter chicken")
        assert result == "butter chicken"

    def test_empty_string(self):
        """Test empty string handling."""
        result = DishNormalizer.normalize("")
        assert result == ""


class TestEmbeddingRequestResponse:
    """Test embedding request/response schemas."""

    def test_embedding_request(self):
        """Test EmbeddingRequest validation."""
        req = EmbeddingRequest(text="rajma chawal")
        assert req.text == "rajma chawal"

    def test_embedding_response(self):
        """Test EmbeddingResponse validation."""
        resp = EmbeddingResponse(embedding=[0.1] * 384, model="test", dimensions=384)
        assert resp.dimensions == 384
        assert len(resp.embedding) == 384


class TestParseCravingResponse:
    """Test parsing response schema."""

    def test_parse_response_fields(self):
        """Test that ParseCravingResponse has all expected fields."""
        req = CravingParseRequest(raw_text="I want rajma chawal", timezone="Asia/Kolkata")
        # confidence is a required field, provide a default value
        resp = CravingParseResponse(**req.model_dump(), confidence=0.85)
        assert resp.confidence >= 0.0 and resp.confidence <= 1.0
        assert hasattr(resp, 'fallback_used')


class TestSemanticMatchResult:
    """Test SemanticMatchResult schema."""

    def test_semantic_match_result(self):
        """Test SemanticMatchResult creation."""
        result = SemanticMatchResult(
            craving_id=str(uuid.uuid4()),
            similarity=0.85,
            matched_fields=["dish", "cuisine"],
        )
        assert result.similarity == 0.85
        assert result.craving_id is not None