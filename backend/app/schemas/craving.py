from pydantic import BaseModel, Field, validator
from typing import Optional, List
from uuid import UUID
from datetime import date, time, datetime


class CravingParseRequest(BaseModel):
    raw_text: str = Field(min_length=1, max_length=500)
    timezone: str = "Asia/Kolkata"


class CravingParseResponse(BaseModel):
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


class CravingCreate(BaseModel):
    raw_text: str = Field(min_length=1, max_length=500)
    dish_id: Optional[UUID] = None
    dish_text: str = Field(min_length=1, max_length=255)
    cuisine: Optional[str] = Field(default=None, max_length=100)
    style: Optional[str] = Field(default=None, max_length=100)
    diet: Optional[str] = Field(default=None, max_length=50)
    budget_min: Optional[int] = Field(default=None, ge=1)
    budget_max: Optional[int] = Field(default=None, ge=1)
    portions: Optional[int] = Field(default=None, ge=1, le=50)
    requested_date: Optional[date] = None
    time_from: Optional[time] = None
    time_to: Optional[time] = None
    fulfilment: Optional[str] = Field(default=None, pattern="^(delivery|pickup|both)$")
    notes: Optional[str] = Field(default=None, max_length=500)

    @validator("budget_max")
    def validate_budget(cls, v, values):
        if v is not None and values.get("budget_min") is not None:
            if v < values["budget_min"]:
                raise ValueError("budget_max must be >= budget_min")
        return v


class CravingUpdate(BaseModel):
    dish_text: Optional[str] = Field(default=None, min_length=1, max_length=255)
    cuisine: Optional[str] = Field(default=None, max_length=100)
    style: Optional[str] = Field(default=None, max_length=100)
    diet: Optional[str] = Field(default=None, max_length=50)
    budget_min: Optional[int] = Field(default=None, ge=1)
    budget_max: Optional[int] = Field(default=None, ge=1)
    portions: Optional[int] = Field(default=None, ge=1, le=50)
    requested_date: Optional[date] = None
    time_from: Optional[time] = None
    time_to: Optional[time] = None
    fulfilment: Optional[str] = Field(default=None, pattern="^(delivery|pickup|both)$")
    notes: Optional[str] = Field(default=None, max_length=500)


class CravingResponse(BaseModel):
    id: UUID
    customer_id: UUID
    raw_text: str
    dish_id: Optional[UUID] = None
    dish_text: Optional[str] = None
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
    parse_confidence: float
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CravingTrendingResponse(BaseModel):
    dish: str
    cuisine: str
    area: str
    count: int
    avg_budget: int