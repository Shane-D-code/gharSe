from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime


class ListingCreate(BaseModel):
    dish_id: UUID
    name: str = Field(min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=2000)
    price: int = Field(ge=1)
    photo_url: Optional[str] = Field(default=None, max_length=500)
    ingredients: List[str] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)
    daily_quantity: int = Field(default=0, ge=0)
    recurring: str = Field(default="", max_length=200)


class ListingUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=2000)
    price: Optional[int] = Field(default=None, ge=1)
    photo_url: Optional[str] = Field(default=None, max_length=500)
    ingredients: Optional[List[str]] = None
    allergens: Optional[List[str]] = None
    daily_quantity: Optional[int] = Field(default=None, ge=0)
    recurring: Optional[str] = Field(default=None, max_length=200)
    active: Optional[bool] = None


class ListingResponse(BaseModel):
    id: UUID
    seller_id: UUID
    dish_id: UUID
    name: str
    description: Optional[str] = None
    price: int
    photo_url: Optional[str] = None
    ingredients: List[str] = []
    allergens: List[str] = []
    daily_quantity: int
    recurring: str
    active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FoodDropCreate(BaseModel):
    seller_id: UUID
    listing_id: Optional[UUID] = None
    dish: str = Field(min_length=1, max_length=255)
    cuisine: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = Field(default=None, max_length=2000)
    price: int = Field(ge=1)
    batch_quantity: int = Field(ge=1, le=500)
    reservation_deadline: datetime
    fulfilment_window_from: datetime
    fulfilment_window_to: datetime
    minimum_batch: int = Field(default=1, ge=1)
    photo_url: Optional[str] = Field(default=None, max_length=500)
    ingredients: List[str] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)
    delivery_eligible: bool = True
    pickup_point: Optional[str] = Field(default=None, max_length=500)


class FoodDropUpdate(BaseModel):
    dish: Optional[str] = Field(default=None, min_length=1, max_length=255)
    cuisine: Optional[str] = Field(default=None, max_length=100)
    description: Optional[str] = Field(default=None, max_length=2000)
    price: Optional[int] = Field(default=None, ge=1)
    batch_quantity: Optional[int] = Field(default=None, ge=1, le=500)
    reservation_deadline: Optional[datetime] = None
    fulfilment_window_from: Optional[datetime] = None
    fulfilment_window_to: Optional[datetime] = None
    minimum_batch: Optional[int] = Field(default=None, ge=1)
    photo_url: Optional[str] = Field(default=None, max_length=500)
    ingredients: Optional[List[str]] = None
    allergens: Optional[List[str]] = None
    delivery_eligible: Optional[bool] = None
    pickup_point: Optional[str] = Field(default=None, max_length=500)
    active: Optional[bool] = None


class FoodDropResponse(BaseModel):
    id: UUID
    seller_id: UUID
    listing_id: Optional[UUID] = None
    dish: str
    cuisine: Optional[str] = None
    description: Optional[str] = None
    price: int
    batch_quantity: int
    reserved_quantity: int
    reservation_deadline: datetime
    fulfilment_window_from: datetime
    fulfilment_window_to: datetime
    minimum_batch: int
    status: str
    photo_url: Optional[str] = None
    ingredients: List[str] = []
    allergens: List[str] = []
    delivery_eligible: bool
    pickup_point: Optional[str] = None
    active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FoodDropCustomerView(BaseModel):
    id: UUID
    dish: str
    image: str
    price: int
    total_portions: int
    claimed: int
    preorder_by: str
    prep_window: str
    fulfilment: List[str]
    chef_id: UUID
    active: bool
    description: str
    cuisine: str
    created_at: str

    class Config:
        from_attributes = True