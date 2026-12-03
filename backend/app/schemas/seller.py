from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class SellerRegistrationRequest(BaseModel):
    kitchen_name: str = Field(min_length=1, max_length=255)
    contact: str = Field(min_length=1, max_length=255)
    area_id: UUID
    cuisines: List[str] = Field(default_factory=list)
    daily_capacity: int = Field(default=24, ge=1, le=200)
    service_radius_km: float = Field(default=3.0, ge=0.5, le=20.0)
    fssai_number: Optional[str] = Field(default=None, max_length=100)
    hygiene_declaration: bool = False


class SellerProfileUpdate(BaseModel):
    kitchen_name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    contact: Optional[str] = Field(default=None, min_length=1, max_length=255)
    bio: Optional[str] = Field(default=None, max_length=2000)
    area_id: Optional[UUID] = None
    cuisines: Optional[List[str]] = None
    lead_time: Optional[str] = None
    daily_capacity: Optional[int] = Field(default=None, ge=1, le=200)
    delivery_radius_km: Optional[float] = Field(default=None, ge=0.5, le=20.0)
    accepting_orders: Optional[bool] = None
    notifications: Optional[dict] = None


class SellerDocumentUpload(BaseModel):
    document_type: str = Field(min_length=1, max_length=50)
    storage_path: str
    expiry_date: Optional[datetime] = None


class SellerDocumentResponse(BaseModel):
    id: UUID
    document_type: str
    storage_path: str
    review_status: str
    reviewed_by: Optional[UUID] = None
    rejection_reason: Optional[str] = None
    uploaded_at: datetime
    expiry_date: Optional[datetime] = None

    class Config:
        from_attributes = True


class SellerProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    kitchen_name: str
    owner: Optional[str] = None
    bio: Optional[str] = None
    contact: str
    area_id: UUID
    cuisines: List[str] = []
    daily_capacity: int
    service_radius_km: float
    fssai_number: Optional[str] = None
    verification_status: str
    verified_at: Optional[datetime] = None
    document_expiry: Optional[datetime] = None
    hygiene_declaration: bool
    rating_average: float
    reliability_score: float
    is_suspended: bool
    accepting_orders: bool
    bank_masked: Optional[str] = None
    notifications: dict = {}
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SellerPublicProfileResponse(BaseModel):
    id: UUID
    kitchen_name: str
    owner: str
    bio: Optional[str] = None
    area: str
    cuisines: List[str] = []
    rating_average: float
    review_count: int
    verified: bool
    verification_status: str
    lead_time: Optional[str] = None
    capacity: int
    delivery_radius_km: float
    accepting_orders: bool

    class Config:
        from_attributes = True


class SellerDashboardResponse(BaseModel):
    incoming_demand_count: int
    active_offers_count: int
    confirmed_batches_count: int
    todays_orders_count: int
    todays_earnings: int
    average_rating: float
    upcoming_preparations: int
    recent_activity: List[dict] = []


class SellerDemandItem(BaseModel):
    cluster_id: UUID
    dish: str
    cuisine: str
    area: str
    day: str
    time: str
    estimated_requests: int
    target_portions: int
    confirmed_reservations: int
    budget_p25: Optional[int] = None
    budget_p75: Optional[int] = None
    distance_km: float
    recommendation_score: float
    recommendation_reason: str