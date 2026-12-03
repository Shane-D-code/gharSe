from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime


class SellerApprovalRequest(BaseModel):
    action: str = Field(pattern="^(approve|reject|suspend|reinstate)$")
    rejection_reason: Optional[str] = Field(default=None, max_length=500)


class AdminSellerListResponse(BaseModel):
    id: UUID
    kitchen_name: str
    owner: str
    area: str
    verification_status: str
    rating_average: float
    review_count: int
    is_suspended: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AdminSellerDetailResponse(BaseModel):
    id: UUID
    kitchen_name: str
    owner: str
    contact: str
    area: str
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
    documents: List[dict] = []
    created_at: datetime

    class Config:
        from_attributes = True


class AdminDashboardMetrics(BaseModel):
    total_users: int
    active_customers: int
    registered_sellers: int
    approved_sellers: int
    pending_verification: int
    total_cravings: int
    active_clusters: int
    offers_submitted: int
    reservations: int
    completed_orders: int
    batch_fill_rate: float
    cancellation_rate: float
    complaints_open: int


class AdminComplaintResponse(BaseModel):
    id: UUID
    order_id: UUID
    customer_name: str
    seller_name: str
    complaint_type: str
    severity: str
    description: str
    status: str
    resolution: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AdminComplaintUpdate(BaseModel):
    status: str = Field(pattern="^(IN_REVIEW|RESOLVED|REJECTED)$")
    resolution: Optional[str] = Field(default=None, max_length=1000)


class AdminListingModerateRequest(BaseModel):
    action: str = Field(pattern="^(approve|hide|remove)$")
    reason: Optional[str] = Field(default=None, max_length=500)