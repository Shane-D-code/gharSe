from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from uuid import UUID


class SignupRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, pattern=r"^\+?[1-9]\d{1,14}$")
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(min_length=1, max_length=255)
    role: str = Field(default="CUSTOMER", pattern="^(CUSTOMER|SELLER)$")

    def get_identifier(self) -> str:
        return self.email or self.phone or ""


class LoginRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserResponse"


class RefreshRequest(BaseModel):
    refresh_token: str


class UserResponse(BaseModel):
    id: UUID
    supabase_user_id: str
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    role: str
    area_id: Optional[UUID] = None
    dietary_preferences: list[str] = []
    cuisine_preferences: list[str] = []
    is_active: bool
    created_at: str


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    phone: Optional[str] = Field(default=None, pattern=r"^\+?[1-9]\d{1,14}$")
    email: Optional[EmailStr] = None
    area_id: Optional[UUID] = None
    dietary_preferences: Optional[list[str]] = None
    cuisine_preferences: Optional[list[str]] = None


# Forward reference resolution
TokenResponse.model_rebuild()