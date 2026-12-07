"""Tests for the Craving Natural-Language Parser."""

from app.ai.parser import FallbackCravingParser
from app.ai.schemas import ParsedCraving


class TestFallbackParser:
    """Test the deterministic fallback parser."""

    def test_parse_homemade_rajma(self):
        """Test parsing homogeneous rajma chawal request."""
        parser = FallbackCravingParser()
        result = parser.parse("I want homemade rajma chawal tomorrow evening")
        assert result.dish == "rajma chawal"
        assert result.cuisine == "North Indian"
        assert result.style == "Homemade"
        assert result.fallback_used is True

    def test_parse_with_budget(self):
        """Test parsing with budget specification."""
        parser = FallbackCravingParser()
        result = parser.parse("I want rajma chawal under ₹150")
        assert result.dish == "rajma chawal"
        assert result.budget_max == 150
        assert result.fallback_used is True

    def test_parse_with_portions(self):
        """Test parsing with portion specification."""
        parser = FallbackCravingParser()
        result = parser.parse("rajma chawal for 4 people")
        assert result.portions == 4
        assert result.fallback_used is True

    def test_parse_hinglish(self):
        """Test parsing Hinglish request."""
        parser = FallbackCravingParser()
        result = parser.parse("Main chahunga paneer paratha kal subah")
        assert result.dish == "paneer paratha"
        assert result.fallback_used is True

    def test_parse_today(self):
        """Test parsing with 'today'."""
        parser = FallbackCravingParser()
        result = parser.parse("I want food today")
        assert result.requested_date is not None
        assert result.fallback_used is True

    def test_parse_tomorrow(self):
        """Test parsing with 'tomorrow'."""
        parser = FallbackCravingParser()
        result = parser.parse("I want food tomorrow")
        assert result.fallback_used is True

    def test_parse_diet_veg(self):
        """Test parsing vegetarian diet."""
        parser = FallbackCravingParser()
        result = parser.parse("veg dal chawal")
        assert result.diet == "veg"
        assert result.fallback_used is True

    def test_parse_diet_non_veg(self):
        """Test parsing non-veg diet."""
        parser = FallbackCravingParser()
        result = parser.parse("chicken curry for dinner")
        assert result.diet == "non-veg"
        assert result.fallback_used is True

    def test_parse_fulfilment_delivery(self):
        """Test parsing delivery fulfilment."""
        parser = FallbackCravingParser()
        result = parser.parse("delivery kardo")
        assert result.fulfilment == "delivery"
        assert result.fallback_used is True

    def test_parse_fulfilment_pickup(self):
        """Test parsing pickup fulfilment."""
        parser = FallbackCravingParser()
        result = parser.parse("mainu collect karna")
        assert result.fulfilment == "pickup"
        assert result.fallback_used is True

    def test_parse_bengali_fish(self):
        """Test Bengali fish curry parsing."""
        parser = FallbackCravingParser()
        result = parser.parse("bengali fish curry this weekend")
        assert result.dish == "bengali fish curry"
        assert result.cuisine == "Bengali"
        assert result.fallback_used is True

    def test_parse_hyderabadi_biryani(self):
        """Test Hyderabadi biryani parsing."""
        parser = FallbackCravingParser()
        result = parser.parse("hyderabadi biryani for dinner")
        assert result.dish == "hyderabadi biryani"
        assert result.cuisine == "Hyderabadi"
        assert result.fallback_used is True

    def test_parse_kadhi_chawal(self):
        """Test Kadhi chawal parsing."""
        parser = FallbackCravingParser()
        result = parser.parse("kadhi chawal lunch")
        assert result.dish == "kadhi chawal"
        assert result.cuisine == "Gujarati"
        assert result.fallback_used is True

    def test_parse_chole_bhature(self):
        """Test Chole bhature parsing."""
        parser = FallbackCravingParser()
        result = parser.parse("chole bhature")
        assert result.dish == "chole bhature"
        assert result.cuisine == "Punjabi"
        assert result.fallback_used is True

    def test_confidence_score(self):
        """Test that confidence is within valid range."""
        parser = FallbackCravingParser()
        result = parser.parse("I want rajma chawal")
        assert 0.0 <= result.confidence <= 1.0
        assert result.fallback_used is True


class TestParseCravingAsync:
    """Test the async parse_craving function."""

    def test_fallback_on_timeout(self):
        """Test that fallback is used when LLM times out."""
        from app.ai.parser import parse_craving
        import asyncio
        result = asyncio.run(parse_craving("I want rajma chawal tomorrow"))
        assert isinstance(result, ParsedCraving)
        assert result.fallback_used is True

    def test_structured_output(self):
        """Test that parsed output has all required fields."""
        from app.ai.parser import parse_craving
        import asyncio
        result = asyncio.run(parse_craving("homemade paneer paratha for 2 people under ₹100"))
        assert result.dish is not None
        assert 0.0 <= result.confidence <= 1.0
        assert hasattr(result, 'fallback_used')