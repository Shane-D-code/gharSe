from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from uuid import UUID
from app.core.dependencies import get_db, get_current_user, require_customer
from app.models.user import User, Area
from app.schemas.auth import UserResponse, UpdateProfileRequest
from app.schemas.user import (
    AddressCreate,
    AddressUpdate,
    AddressResponse,
    TasteMemoryUpdate,
    TasteMemoryResponse,
    CustomerProfileResponse,
    AreaResponse,
)

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(
    user: User = Depends(get_current_user),
):
    """Get current user profile."""
    return UserResponse(
        id=user.id,
        supabase_user_id=user.supabase_user_id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        role=user.role,
        area_id=user.area_id,
        dietary_preferences=user.dietary_preferences,
        cuisine_preferences=user.cuisine_preferences,
        is_active=user.is_active,
        created_at=user.created_at.isoformat(),
    )


@router.patch("/me", response_model=UserResponse)
async def update_profile(
    request: UpdateProfileRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update current user profile."""
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    await db.commit()
    await db.refresh(user)

    return UserResponse(
        id=user.id,
        supabase_user_id=user.supabase_user_id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        role=user.role,
        area_id=user.area_id,
        dietary_preferences=user.dietary_preferences,
        cuisine_preferences=user.cuisine_preferences,
        is_active=user.is_active,
        created_at=user.created_at.isoformat(),
    )


# Address endpoints
@router.get("/me/addresses", response_model=list[AddressResponse])
async def list_addresses(
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """List user addresses (stored in user profile for now)."""
    # In a full implementation, this would be a separate table
    # For now, we'll store addresses in user profile JSON
    return []


@router.post("/me/addresses", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
async def add_address(
    request: AddressCreate,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Add a new address."""
    # This would typically be a separate Address model
    # For MVP, we'll return a mock response
    raise HTTPException(status_code=501, detail="Address management not fully implemented")


@router.patch("/me/addresses/{address_id}", response_model=AddressResponse)
async def update_address(
    address_id: UUID,
    request: AddressUpdate,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Update an address."""
    raise HTTPException(status_code=501, detail="Address management not fully implemented")


@router.delete("/me/addresses/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_address(
    address_id: UUID,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Delete an address."""
    raise HTTPException(status_code=501, detail="Address management not fully implemented")


# Taste memory endpoints
@router.get("/me/taste-memory", response_model=TasteMemoryResponse)
async def get_taste_memory(
    user: User = Depends(require_customer),
):
    """Get user's taste memory."""
    return TasteMemoryResponse(
        favourite_dishes=user.cuisine_preferences,  # Using cuisine_preferences as proxy
        spice_level="Medium",
        cuisines=user.cuisine_preferences,
        restrictions=user.dietary_preferences,
        allergies=[],
        notes="",
    )


@router.patch("/me/taste-memory", response_model=TasteMemoryResponse)
async def update_taste_memory(
    request: TasteMemoryUpdate,
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Update user's taste memory."""
    if request.favourite_dishes is not None:
        user.cuisine_preferences = request.favourite_dishes
    if request.cuisines is not None:
        user.cuisine_preferences = request.cuisines
    if request.restrictions is not None:
        user.dietary_preferences = request.restrictions

    await db.commit()
    await db.refresh(user)

    return TasteMemoryResponse(
        favourite_dishes=request.favourite_dishes or [],
        spice_level=request.spice_level,
        cuisines=request.cuisines or [],
        restrictions=request.restrictions or [],
        allergies=request.allergies or [],
        notes=request.notes,
    )


# Areas
@router.get("/areas", response_model=list[AreaResponse])
async def list_areas(
    city: str = "Bengaluru",
    db: AsyncSession = Depends(get_db),
):
    """List available areas."""
    result = await db.execute(select(Area).where(Area.city == city))
    areas = result.scalars().all()
    return [AreaResponse.model_validate(area) for area in areas]


# Customer full profile (for frontend ProfilePage)
@router.get("/me/profile", response_model=CustomerProfileResponse)
async def get_customer_profile(
    user: User = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Get full customer profile for frontend."""
    area_name = None
    if user.area_id:
        area_result = await db.execute(select(Area).where(Area.id == user.area_id))
        area = area_result.scalar_one_or_none()
        if area:
            area_name = area.name

    return CustomerProfileResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        area_id=user.area_id,
        avatar_tone="coral",
        addresses=[],
        joined_on=user.created_at.strftime("%B %Y"),
        taste_memory=TasteMemoryResponse(
            favourite_dishes=[],
            spice_level="Medium",
            cuisines=user.cuisine_preferences,
            restrictions=user.dietary_preferences,
            allergies=[],
            notes="",
        ),
    )