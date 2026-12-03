from pydantic import BaseModel, Field, validator
from typing import Optional, List
from uuid import UUID
from datetime import datetime, time
from decimal import Decimal


class OfferCreate(BaseModel):
    cluster_id: Optional[UUID] = None
    craving_id: Optional[UUID] = None
    price_per_portion: int = Field(ge=1)
    portions_total: int = Field(ge=1, le=200)
    prep_ready_at: datetime
    pickup_point: Optional[str] = Field(default=None, max_length=500)
    delivery_eligible: bool = True
    ingredients: List[str] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)
    minimum_batch: int = Field(default=1, ge=1)
    reservation_deadline: datetime
    seller_note: Optional[str] = Field(default=None, max_length=500)

    @validator("reservation_deadline")
    def validate_deadline(cls, v, values):
        if "prep_ready_at" in values and v >= values["prep_ready_at"]:
            raise ValueError("reservation_deadline must be before prep_ready_at")
        return v


class OfferUpdate(BaseModel):
    price_per_portion: Optional[int] = Field(default=None, ge=1)
    portions_total: Optional[int] = Field(default=None, ge=1, le=200)
    prep_ready_at: Optional[datetime] = None
    pickup_point: Optional[str] = Field(default=None, max_length=500)
    delivery_eligible: Optional[bool] = None
    ingredients: Optional[List[str]] = None
    allergens: Optional[List[str]] = None
    minimum_batch: Optional[int] = Field(default=None, ge=1)
    reservation_deadline: Optional[datetime] = None
    seller_note: Optional[str] = Field(default=None, max_length=500)
    status: Optional[str] = Field(default=None, pattern="^(OPEN|WITHDRAWN|CANCELLED)$")


class OfferResponse(BaseModel):
    id: UUID
    seller_id: UUID
    cluster_id: Optional[UUID] = None
    craving_id: Optional[UUID] = None
    price_per_portion: int
    portions_total: int
    portions_reserved: int
    prep_ready_at: datetime
    pickup_point: Optional[str] = None
    delivery_eligible: bool
    ingredients: List[str] = []
    allergens: List[str] = []
    minimum_batch: int
    reservation_deadline: datetime
    status: str
    kind: str
    seller_note: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OfferCustomerView(BaseModel):
    """Offer view for customers."""
    id: UUID
    chef_id: UUID
    chef_name: str
    dish: str
    cuisine: str
    description: str
    price: int
    portions: int
    day: str
    time: str
    fulfilment: List[str]
    image: str
    ingredients: List[str] = []
    allergens: List[str] = []
    rating: float
    review_count: int
    verified: bool
    distance_km: float
    tags: List[str] = []
    kind: str
    circle_id: Optional[UUID] = None
    drop_id: Optional[UUID] = None
    created_at: str

    class Config:
        from_attributes = True


class OfferSellerView(BaseModel):
    """Offer view for sellers with forecast."""
    id: UUID
    cluster_id: Optional[UUID] = None
    dish: str
    cuisine: str
    price_per_portion: int
    portions_total: int
    portions_reserved: int
    prep_ready_at: datetime
    pickup_point: Optional[str] = None
    delivery_eligible: bool
    status: str
    kind: str
    created_at: datetime
    forecast: Optional["ForecastResponse"] = None

    class Config:
        from_attributes = True


class ForecastResponse(BaseModel):
    id: UUID
    offer_id: UUID
    confirmed: int
    pending: int
    estimated_extra: int
    suggested_quantity: int
    range_low: int
    range_high: int
    confidence: str
    inputs_json: dict
    accepted_quantity: Optional[int] = None
    accepted_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ForecastRecalculateRequest(BaseModel):
    pass


class CapacityUpdateRequest(BaseModel):
    portions_total: int = Field(ge=1)