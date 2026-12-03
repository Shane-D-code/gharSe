from typing import Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.seller import Seller, SellerDocument, SellerVerificationStatus
from app.models.user import User


async def register_seller(
    db: AsyncSession,
    user: User,
    kitchen_name: str,
    contact: str,
    area_id: UUID,
    cuisines: list,
    daily_capacity: int,
    service_radius_km: float,
    fssai_number: Optional[str],
    hygiene_declaration: bool,
) -> Seller:
    """Register a new seller."""
    seller = Seller(
        user_id=user.id,
        kitchen_name=kitchen_name,
        contact=contact,
        area_id=area_id,
        cuisines=cuisines,
        daily_capacity=daily_capacity,
        service_radius_km=service_radius_km,
        fssai_number=fssai_number,
        hygiene_declaration=hygiene_declaration,
        verification_status=SellerVerificationStatus.PENDING,
    )

    db.add(seller)
    await db.commit()
    await db.refresh(seller)

    return seller


async def get_seller_profile(db: AsyncSession, seller_id: UUID) -> Optional[Seller]:
    """Get seller profile by ID."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    return result.scalar_one_or_none()


async def get_seller_by_user_id(db: AsyncSession, user_id: UUID) -> Optional[Seller]:
    """Get seller by user ID."""
    result = await db.execute(select(Seller).where(Seller.user_id == user_id))
    return result.scalar_one_or_none()


async def update_seller_profile(
    db: AsyncSession,
    seller: Seller,
    updates: dict,
) -> Seller:
    """Update seller profile."""
    for field, value in updates.items():
        if hasattr(seller, field):
            setattr(seller, field, value)

    await db.commit()
    await db.refresh(seller)

    return seller


async def upload_seller_document(
    db: AsyncSession,
    seller_id: UUID,
    document_type: str,
    storage_path: str,
    expiry_date: Optional[datetime] = None,
) -> SellerDocument:
    """Upload a seller document."""
    document = SellerDocument(
        seller_id=seller_id,
        document_type=document_type,
        storage_path=storage_path,
        review_status=SellerVerificationStatus.PENDING,
        expiry_date=expiry_date,
    )

    db.add(document)
    await db.commit()
    await db.refresh(document)

    return document


async def get_seller_documents(db: AsyncSession, seller_id: UUID) -> list[SellerDocument]:
    """Get all documents for a seller."""
    result = await db.execute(select(SellerDocument).where(SellerDocument.seller_id == seller_id))
    return result.scalars().all()