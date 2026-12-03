from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class OrderCreate(BaseModel):
    offer_id: Optional[UUID] = None
    food_drop_id: Optional[UUID] = None
    quantity: int = Field(default=1, ge=1, le=50)
    fulfilment_method: str = Field(pattern="^(delivery|pickup)$")
    address_id: Optional[UUID] = None
    address_line: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = Field(default=None, max_length=500)
    idempotency_key: str = Field(min_length=1, max_length=100)


class OrderStatusUpdate(BaseModel):
    status: str = Field(pattern="^(CONFIRMED|PREPARING|READY|OUT_FOR_DELIVERY|READY_FOR_PICKUP|FULFILLED|CANCELLED|REFUNDED)$")


class OrderCancelRequest(BaseModel):
    reason: Optional[str] = Field(default=None, max_length=500)


class OrderResponse(BaseModel):
    id: UUID
    customer_id: UUID
    seller_id: UUID
    offer_id: Optional[UUID] = None
    food_drop_id: Optional[UUID] = None
    quantity: int
    item_amount: int
    platform_fee: int
    delivery_fee: int
    total_amount: int
    fulfilment_method: str
    pickup_reference: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OrderDetailResponse(OrderResponse):
    customer_name: str
    seller_name: str
    dish: str
    image: str
    day: str
    time: str
    address: str
    notes: Optional[str] = None
    circle_id: Optional[UUID] = None
    source: str
    partner: Optional[str] = None
    status_history: List["OrderEventResponse"] = []

    class Config:
        from_attributes = True


class OrderEventResponse(BaseModel):
    id: UUID
    order_id: UUID
    previous_status: Optional[str] = None
    new_status: str
    actor_id: Optional[UUID] = None
    event_time: datetime
    notes: Optional[str] = None

    class Config:
        from_attributes = True


class OrderSellerView(BaseModel):
    id: UUID
    code: str
    customer_name: str
    dish: str
    quantity: int
    total: int
    status: str
    fulfilment: str
    day: str
    time: str
    created_at: str
    source: str
    notes: Optional[str] = None

    class Config:
        from_attributes = True