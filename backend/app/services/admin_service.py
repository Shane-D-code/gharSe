from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timezone
from app.models.seller import Seller, SellerVerificationStatus
from app.models.user import User
from app.models.order import Complaint, ComplaintStatus
from app.models.craving import Craving
from app.models.offer import Offer
from app.models.order import Order, OrderStatus


async def get_dashboard_metrics(db: AsyncSession) -> dict:
    """Get admin dashboard metrics."""
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar() or 0
    active_customers = (await db.execute(
        select(func.count()).select_from(User).where(User.role == "CUSTOMER", User.is_active == True)
    )).scalar() or 0
    registered_sellers = (await db.execute(
        select(func.count()).select_from(User).where(User.role == "SELLER")
    )).scalar() or 0
    approved_sellers = (await db.execute(
        select(func.count()).select_from(Seller).where(Seller.verification_status == SellerVerificationStatus.APPROVED)
    )).scalar() or 0
    pending_verification = (await db.execute(
        select(func.count()).select_from(Seller).where(Seller.verification_status == SellerVerificationStatus.PENDING)
    )).scalar() or 0
    total_cravings = (await db.execute(select(func.count()).select_from(Craving))).scalar() or 0
    offers_submitted = (await db.execute(select(func.count()).select_from(Offer))).scalar() or 0
    reservations = (await db.execute(
        select(func.count()).select_from(Order).where(Order.status != OrderStatus.CANCELLED)
    )).scalar() or 0
    completed_orders = (await db.execute(
        select(func.count()).select_from(Order).where(Order.status == OrderStatus.FULFILLED)
    )).scalar() or 0
    complaints_open = (await db.execute(
        select(func.count()).select_from(Complaint).where(Complaint.status == ComplaintStatus.OPEN)
    )).scalar() or 0

    return {
        "total_users": total_users,
        "active_customers": active_customers,
        "registered_sellers": registered_sellers,
        "approved_sellers": approved_sellers,
        "pending_verification": pending_verification,
        "total_cravings": total_cravings,
        "active_clusters": 0,
        "offers_submitted": offers_submitted,
        "reservations": reservations,
        "completed_orders": completed_orders,
        "batch_fill_rate": 0.0,
        "cancellation_rate": 0.0,
        "complaints": complaints_open,
    }


async def approve_seller(db: AsyncSession, seller_id: UUID) -> Seller:
    """Approve a seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise ValueError("Seller not found")

    seller.verification_status = SellerVerificationStatus.APPROVED
    seller.verified_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(seller)

    return seller


async def reject_seller(db: AsyncSession, seller_id: UUID) -> Seller:
    """Reject a seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise ValueError("Seller not found")

    seller.verification_status = SellerVerificationStatus.REJECTED
    await db.commit()
    await db.refresh(seller)

    return seller


async def suspend_seller(db: AsyncSession, seller_id: UUID) -> Seller:
    """Suspend a seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise ValueError("Seller not found")

    seller.is_suspended = True
    seller.verification_status = SellerVerificationStatus.SUSPENDED
    await db.commit()
    await db.refresh(seller)

    return seller


async def reinstate_seller(db: AsyncSession, seller_id: UUID) -> Seller:
    """Reinstate a suspended seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise ValueError("Seller not found")

    seller.is_suspended = False
    seller.verification_status = SellerVerificationStatus.APPROVED
    await db.commit()
    await db.refresh(seller)

    return seller


async def resolve_complaint(db: AsyncSession, complaint_id: UUID, status: str, resolution: str, admin_id: UUID) -> Complaint:
    """Resolve a complaint."""
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()

    if not complaint:
        raise ValueError("Complaint not found")

    complaint.status = status
    complaint.resolution = resolution
    complaint.resolved_by = admin_id
    complaint.resolved_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(complaint)

    return complaint