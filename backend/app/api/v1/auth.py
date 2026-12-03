from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
import httpx
from app.core.config import get_settings
from app.core.dependencies import get_db
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    TokenResponse,
    RefreshRequest,
    UserResponse,
)
from app.schemas.common import MessageResponse

router = APIRouter()
settings = get_settings()


async def call_supabase_auth(endpoint: str, payload: dict) -> dict:
    """Call Supabase Auth API."""
    url = f"{settings.SUPABASE_URL}/auth/v1/{endpoint}"
    headers = {
        "apikey": settings.SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {settings.SUPABASE_ANON_KEY}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=payload, headers=headers)
        if response.status_code >= 400:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=response.json().get("msg", "Authentication failed"),
            )
        return response.json()


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def signup(request: SignupRequest):
    """Register a new user via Supabase Auth."""
    identifier = request.get_identifier()
    if not identifier:
        raise HTTPException(status_code=400, detail="Email or phone required")

    payload = {
        "email": request.email,
        "phone": request.phone,
        "password": request.password,
        "data": {
            "name": request.name,
            "role": request.role,
        },
    }

    # Remove None values
    payload = {k: v for k, v in payload.items() if v is not None}
    if "data" in payload:
        payload["data"] = {k: v for k, v in payload["data"].items() if v is not None}

    result = await call_supabase_auth("signup", payload)

    return TokenResponse(
        access_token=result["session"]["access_token"],
        refresh_token=result["session"]["refresh_token"],
        expires_in=result["session"]["expires_in"],
        user=UserResponse(
            id=result["user"]["id"],
            supabase_user_id=result["user"]["id"],
            name=result["user"].get("user_metadata", {}).get("name", request.name),
            email=result["user"].get("email"),
            phone=result["user"].get("phone"),
            role=result["user"].get("user_metadata", {}).get("role", "CUSTOMER"),
            area_id=None,
            dietary_preferences=[],
            cuisine_preferences=[],
            is_active=True,
            created_at=result["user"]["created_at"],
        ),
    )


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    """Login via Supabase Auth."""
    if not request.email and not request.phone:
        raise HTTPException(status_code=400, detail="Email or phone required")

    payload = {
        "password": request.password,
    }
    if request.email:
        payload["email"] = request.email
    if request.phone:
        payload["phone"] = request.phone

    result = await call_supabase_auth("token?grant_type=password", payload)

    return TokenResponse(
        access_token=result["access_token"],
        refresh_token=result["refresh_token"],
        expires_in=result["expires_in"],
        user=UserResponse(
            id=result["user"]["id"],
            supabase_user_id=result["user"]["id"],
            name=result["user"].get("user_metadata", {}).get("name", ""),
            email=result["user"].get("email"),
            phone=result["user"].get("phone"),
            role=result["user"].get("user_metadata", {}).get("role", "CUSTOMER"),
            area_id=None,
            dietary_preferences=[],
            cuisine_preferences=[],
            is_active=True,
            created_at=result["user"]["created_at"],
        ),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshRequest):
    """Refresh access token using refresh token."""
    payload = {
        "refresh_token": request.refresh_token,
        "grant_type": "refresh_token",
    }

    result = await call_supabase_auth("token?grant_type=refresh_token", payload)

    return TokenResponse(
        access_token=result["access_token"],
        refresh_token=result["refresh_token"],
        expires_in=result["expires_in"],
        user=UserResponse(
            id=result["user"]["id"],
            supabase_user_id=result["user"]["id"],
            name=result["user"].get("user_metadata", {}).get("name", ""),
            email=result["user"].get("email"),
            phone=result["user"].get("phone"),
            role=result["user"].get("user_metadata", {}).get("role", "CUSTOMER"),
            area_id=None,
            dietary_preferences=[],
            cuisine_preferences=[],
            is_active=True,
            created_at=result["user"]["created_at"],
        ),
    )


@router.post("/logout", response_model=MessageResponse)
async def logout():
    """Logout - client should discard tokens."""
    return MessageResponse(message="Logged out successfully")