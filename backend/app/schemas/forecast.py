from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime, time


class IngredientEstimate(BaseModel):
    name: str
    quantity: str
    note: str


class BatchRecommendationResponse(BaseModel):
    confirmed_portions: int
    suggested_qty: int
    suggested_min: int
    suggested_max: int
    buffer: int
    fill_rate: int
    ingredients: List[IngredientEstimate]
    prep_checklist: List[dict]
    packaging_checklist: List[dict]
    schedule: List[dict]
    risk_label: str
    explanation: str


class BatchPlanResponse(BaseModel):
    id: UUID
    dish: str
    image: str
    day: str
    time: str
    confirmed_portions: int
    suggested_qty: int
    final_qty: Optional[int] = None
    status: str
    ingredients: List[str] = []
    created_at: datetime

    class Config:
        from_attributes = True


class BatchConfirmRequest(BaseModel):
    quantity: int = Field(ge=1)