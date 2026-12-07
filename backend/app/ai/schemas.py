from pydantic import BaseModel, Field, validator
from typing import Optional, List
from uuid import UUID
from datetime import date, time, datetime


class ParsedCraving(BaseModel):
    """Structured craving information extracted from natural language."""
    dish: Optional[str] = None
    cuisine: Optional[str] = None
    style: Optional[str] = None
    diet: Optional[str] = None
    budget_min: Optional[int] = Field(default=None, ge=1)
    budget_max: Optional[int] = Field(default=None, ge=1)
    portions: Optional[int] = Field(default=None, ge=1, le=50)
    requested_date: Optional[date] = None
    time_from: Optional[time] = None
    time_to: Optional[time] = None
    fulfilment: Optional[str] = None
    notes: Optional[str] = None
    confidence: float = Field(ge=0.0, le=1.0)
    fallback_used: bool = False

    @validator("budget_max")
    def validate_budget(cls, v, values):
        if v is not None and values.get("budget_min") is not None:
            if v < values["budget_min"]:
                raise ValueError("budget_max must be >= budget_min")
        return v


class DishNormalizer:
    """Normalizes dish names and handles aliases."""

    # Multilingual dish name mapping
    DISH_ALIASES = {
        "english": ["regular", "normal", "standard"],
        "hindi": {
            "rajma": "rajma chawal",
            "dal": "dal chawal",
            "paneer": "paneer butter masala",
            "kadhi": "kadhi chawal",
            "chole": "chole bhature",
            "biryani": "hyderabadi biryani",
        },
        "binglish": {
            "rajma chawal": "rajma chawal",
            "paneer paratha": "paneer paratha",
            "aloo paratha": "aloo paratha",
            "dal chawal": "dal chawal",
            "chole bhature": "chole bhature",
        },
    }

    @classmethod
    def normalize(cls, dish_name: str) -> str:
        """Normalize a dish name to canonical form."""
        if not dish_name:
            return ""

        dish_lower = dish_name.lower().strip()

        # Check direct aliases
        for category, aliases in cls.DISH_ALIASES.items():
            for alias in aliases:
                if dish_lower == alias or dish_lower in alias:
                    # Find the canonical form
                    return dish_lower

        # Try Hindi binglish mapping
        if dish_lower in cls.DISH_ALIASES["hindi"]:
            return cls.DISH_ALIASES["hindi"][dish_lower]

        if dish_lower in cls.DISH_ALIASES["binglish"]:
            return cls.DISH_ALIASES["binglish"][dish_lower]

        # Return as-is if no alias found
        return dish_lower

    @classmethod
    def expand_aliases(cls, dish_name: str) -> List[str]:
        """Expand a dish name to all known aliases."""
        if not dish_name:
            return []

        dish_lower = dish_name.lower().strip()
        aliases = set()

        # Check all categories
        for category, alias_list in cls.DISH_ALIASES.items():
            for alias in alias_list:
                if dish_lower == alias or dish_lower in alias:
                    aliases.add(alias)
                if alias in dish_lower:
                    aliases.add(alias)

        # Check Hindi mapping
        for hinglish, canonical in cls.DISH_ALIASES["hindi"].items():
            if hinglish in dish_lower or canonical in dish_lower:
                aliases.add(canonical)

        return list(aliases)


class EmbeddingRequest(BaseModel):
    text: str
    model: Optional[str] = None


class EmbeddingResponse(BaseModel):
    embedding: List[float]
    model: str
    dimensions: int


class SemanticMatchResult(BaseModel):
    craving_id: str
    similarity: float
    matched_fields: List[str] = Field(default_factory=list)


class ClusterCandidate(BaseModel):
    craving_id: str
    score: float
    reasons: List[str] = Field(default_factory=list)


class ChefRecommendation(BaseModel):
    seller_id: str
    score: float
    reasons: List[str] = Field(default_factory=list)
    cuisine_fit: float = Field(default=0.0, ge=0.0, le=1.0)
    distance_score: float = Field(default=0.0, ge=0.0, le=1.0)
    price_compatibility: float = Field(default=0.0, ge=0.0, le=1.0)
    capacity_availability: float = Field(default=0.0, ge=0.0, le=1.0)
    rating_reliability: float = Field(default=0.0, ge=0.0, le=1.0)
    verification_freshness: float = Field(default=0.0, ge=0.0, le=1.0)


class ForecastInput(BaseModel):
    confirmed: int = Field(default=0, ge=0)
    pending: int = Field(default=0, ge=0)
    conversion_rate: float = Field(default=0.35, ge=0.0, le=1.0)
    walkin_buffer: float = Field(default=0.10, ge=0.0, le=1.0)
    cancel_rate: float = Field(default=0.05, ge=0.0, le=1.0)
    capacity: int = Field(default=100, ge=1)


class ForecastOutput(BaseModel):
    confirmed: int
    estimated_extra: int
    suggested_quantity: int
    range_low: int
    range_high: int
    confidence: str
    explanation: str


class ParseCravingRequest(BaseModel):
    """Request model for craving parsing endpoint."""
    raw_text: str = Field(min_length=1, max_length=500)
    timezone: str = "Asia/Kolkata"


class ParseCravingResponse(BaseModel):
    """Response model for craving parsing endpoint."""
    dish: Optional[str] = None
    cuisine: Optional[str] = None
    style: Optional[str] = None
    diet: Optional[str] = None
    budget_min: Optional[int] = None
    budget_max: Optional[int] = None
    portions: Optional[int] = None
    requested_date: Optional[date] = None
    time_from: Optional[time] = None
    time_to: Optional[time] = None
    fulfilment: Optional[str] = None
    notes: Optional[str] = None
    confidence: float = Field(ge=0.0, le=1.0)
    fallback_used: bool = False


class ClusterMembershipRequest(BaseModel):
    """Request for joining a cluster."""
    pass  # No additional fields needed


class ForecastAssumptions(BaseModel):
    """Store assumptions used in forecast calculation."""
    conversion_rate: float
    walkin_buffer: float
    cancel_rate: float
    pending_interest: int
    seller_capacity: int

    model_config = {"from_attributes": True}