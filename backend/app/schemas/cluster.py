from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime, time


class ClusterJoinRequest(BaseModel):
    pass  # No additional fields needed


class ClusterLeaveRequest(BaseModel):
    pass


class ClusterMemberResponse(BaseModel):
    name: str
    tone: str


class ClusterResponse(BaseModel):
    id: UUID
    dish_id: UUID
    dish: str
    cuisine: str
    area_id: UUID
    area: str
    window_from: datetime
    window_to: datetime
    budget_p25: Optional[int] = None
    budget_p75: Optional[int] = None
    customer_count: int
    total_portions: int
    status: str
    created_at: datetime
    updated_at: datetime
    members: List[ClusterMemberResponse] = []
    joined: bool = False

    class Config:
        from_attributes = True


class ClusterDetailResponse(ClusterResponse):
    """Extended cluster detail for customer view (anonymized)."""
    pass


class ClusterSellerViewResponse(BaseModel):
    """Cluster view for sellers - includes recommendation score."""
    id: UUID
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
    radius_km: float
    distance_km: float
    recommendation_score: float
    recommendation_reason: str
    created_at: datetime
    members: List[ClusterMemberResponse] = []

    class Config:
        from_attributes = True