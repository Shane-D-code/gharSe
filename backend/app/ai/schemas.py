from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, time


class ParsedCraving(BaseModel):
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
    matched_fields: List[str]


class ClusterCandidate(BaseModel):
    craving_id: str
    score: float
    reasons: List[str]


class ChefRecommendation(BaseModel):
    seller_id: str
    score: float
    reasons: List[str]
    cuisine_fit: float
    distance_score: float
    price_compatibility: float
    capacity_availability: float
    rating_reliability: float
    verification_freshness: float


class ForecastInput(BaseModel):
    confirmed: int
    pending: int
    conversion_rate: float = 0.35
    walkin_buffer: float = 0.10
    cancel_rate: float = 0.05
    capacity: int

class ForecastOutput(BaseModel):
    confirmed: int
    estimated_extra: int
    suggested_quantity: int
    range_low: int
    range_high: int
    confidence: str
    explanation: str