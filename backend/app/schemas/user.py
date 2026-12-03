from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class AddressBase(BaseModel):
    label: str = Field(min_length=1, max_length=50)
    line: str = Field(min_length=1, max_length=500)
    area_id: UUID
    is_default: bool = False


class AddressCreate(AddressBase):
    pass


class AddressUpdate(BaseModel):
    label: Optional[str] = Field(default=None, min_length=1, max_length=50)
    line: Optional[str] = Field(default=None, min_length=1, max_length=500)
    area_id: Optional[UUID] = None
    is_default: Optional[bool] = None


class AddressResponse(AddressBase):
    id: UUID
    is_default: bool

    class Config:
        from_attributes = True


class TasteMemoryBase(BaseModel):
    favourite_dishes: List[str] = []
    spice_level: str = "Medium"
    cuisines: List[str] = []
    restrictions: List[str] = []
    allergies: List[str] = []
    notes: str = ""


class TasteMemoryUpdate(TasteMemoryBase):
    pass


class TasteMemoryResponse(TasteMemoryBase):
    class Config:
        from_attributes = True


class CustomerProfileResponse(BaseModel):
    id: UUID
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    area_id: Optional[UUID] = None
    avatar_tone: str
    addresses: List[AddressResponse] = []
    joined_on: str
    taste_memory: Optional[TasteMemoryResponse] = None

    class Config:
        from_attributes = True


class AreaResponse(BaseModel):
    id: UUID
    name: str
    city: str
    state: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    class Config:
        from_attributes = True