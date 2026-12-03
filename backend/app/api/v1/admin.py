from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List
from datetime import datetime, timezone
from app.core.dependencies import get_db, require_admin
from app.models.seller import Seller, SellerVerificationStatus
from app.models.user import User
from app.models.craving import Craving
from app.models.offer import Offer
from app.models.order import Order, OrderStatus
from app.schemas.admin import (
    SellerApprovalRequest,
    AdminSellerListResponse,
    AdminSellerDetailResponse,
    AdminDashboardMetrics,
    AdminComplaintResponse,
    AdminComplaintUpdate,
)
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.get("/dashboard", response_model=AdminDashboardMetrics)
async def get_admin_dashboard(
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Get admin dashboard metrics."""
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar() or 0
    active_customers = (await db.execute(select(func.count()).select_from(User).where(User.role == "CUSTOMER", User.is_active == True))).scalar() or 0
    registered_sellers = (await db.execute(select(func.count()).select_from(User).where(User.role == "SELLER"))).scalar() or 0
    approved_sellers = (await db.execute(select(func.count()).select_from(Seller).where(Seller.verification_status == SellerVerificationStatus.APPROVED))).scalar() or 0
    pending_verification = (await db.execute(select(func.count()).select_from(Seller).where(Seller.verification_status == SellerVerificationStatus.PENDING))).scalar() or 0
    total_cravings = (await db.execute(select(func.count()).select_from(Craving))).scalar() or 0
    active_clusters = 0  # Would query clusters table
    offers_submitted = (await db.execute(select(func.count()).select_from(Offer))).scalar() or 0
    reservations = (await db.execute(select(func.count()).select_from(Order).where(Order.status != OrderStatus.CANCELLED))).scalar() or 0
    completed_orders = (await db.execute(select(func.count()).select_from(Order).where(Order.status == OrderStatus.FULFILLED))).scalar() or 0

    return AdminDashboardMetrics(
        total_users=total_users,
        active_customers=active_customers,
        registered_sellers=registered_sellers,
        approved_sellers=approved_sellers,
        pending_verification=pending_verification,
        total_cravings=total_cravings,
        active_clusters=active_clusters,
        offers_submitted=offers_submitted,
        reservations=reservations,
        completed_orders=completed_orders,
        batch_fill_rate=0.0,
        cancellation_rate=0.0,
        complaints=0,
    )


@router.get("/sellers/pending", response_model=PaginatedResponse[AdminSellerListResponse])
async def list_pending_sellers(
    params: PaginationParams = Depends(),
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """List sellers pending verification."""
    result = await db.execute(
        select(Seller)
        .options(selectinload(Seller.user))
        .where(Seller.verification_status == SellerVerificationStatus.PENDING)
        .order_by(Seller.created_at.desc())
        .offset(params.offset)
        .limit(params.limit)
    )
    sellers = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Seller).where(Seller.verification_status == SellerVerificationStatus.PENDING)
    )
    total = total_result.scalar() or 0

    items = []
    for seller in sellers:
        items.append(AdminSellerListResponse(
            id=seller.id,
            kitchen_name=seller.kitchen_name,
            owner=seller.user.name if seller.user else "Unknown",
            area="Area",
            verification_status=seller.verification_status,
            rating_average=float(seller.rating_average),
            review_count=0,
            is_suspended=seller.is_suspended,
            created_at=seller.created_at,
        ))

    return PaginatedResponse.create(items, total, params)


@router.get("/sellers/{seller_id}", response_model=AdminSellerDetailResponse)
async def get_seller_detail(
    seller_id: UUID,
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Get seller detail for admin review."""
    result = await db.execute(
        select(Seller).options(selectinload(Seller.user), selectinload(Seller.documents)).where(Seller.id == seller_id)
    )
    seller = result.scalar_one_or_none()

    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    return AdminSellerDetailResponse(
        id=seller.id,
        kitchen_name=seller.kitchen_name,
        owner=seller.user.name if seller.user else "Unknown",
        contact=seller.contact,
        area="Area",
        cuisines=seller.cuisines,
        daily_capacity=seller.daily_capacity,
        service_radius_km=float(seller.service_radius_km),
        fssai_number=seller.fssai_number,
        verification_status=seller.verification_status,
        verified_at=seller.verified_at,
        document_expiry=seller.document_expiry,
        hygiene_declaration=seller.hygiene_declaration,
        rating_average=float(seller.rating_average),
        reliability_score=float(seller.reliability_score),
        is_suspended=seller.is_suspended,
        accepting_orders=True,
        documents=[],
        created_at=seller.created_at,
    )


@router.post("/sellers/{seller_id}/approve", response_model=dict)
async def approve_seller(
    seller_id: UUID,
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Approve a seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    seller.verification_status = SellerVerificationStatus.APPROVED
    seller.verified_at = datetime.now(timezone.utc)
    await db.commit()

    return {"message": "Seller approved successfully"}


@router.post("/sellers/{seller_id}/reject", response_model=dict)
async def reject_seller(
    seller_id: UUID,
    request: SellerApprovalRequest,
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Reject a seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    seller.verification_status = SellerVerificationStatus.REJECTED
    await db.commit()

    return {"message": "Seller rejected"}


@router.post("/sellers/{seller_id}/suspend", response_model=dict)
async def suspend_seller(
    seller_id: UUID,
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Suspend a seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    seller.is_suspended = True
    seller.verification_status = SellerVerificationStatus.SUSPENDED
    await db.commit()

    return {"message": "Seller suspended"}


@router.post("/sellers/{seller_id}/reinstate", response_model=dict)
async def reinstate_seller(
    seller_id: UUID,
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Reinstate a suspended seller."""
    result = await db.execute(select(Seller).where(Seller.id == seller_id))
    seller = result.scalar_one_or_none()

    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    seller.is_suspended = False
    seller.verification_status = SellerVerificationStatus.APPROVED
    await db.commit()

    return {"message": "Seller reinstated"}


@router.get("/complaints", response_model=PaginatedResponse[AdminComplaintResponse])
async def list_complaints_admin(
    params: PaginationParams = Depends(),
    status_filter: str = None,
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """List all complaints for admin."""
    query = select(__import__('app.models.order', fromlist=['Complaint']).Complaint).options(
        selectinload(__import__('app.models.order', fromlist=['Complaint']).Complaint.order)
    )

    if status_filter:
        query = query.where(__import__('app.models.order', fromlist=['Complaint']).Complaint.status == status_filter)

    query = query.order_by(__import__('app.models.order', fromlist=['Complaint']).Complaint.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    complaints = result.scalars().all()

    total_result = await db.execute(select(func.count()).select_from(__import__('app.models.order', fromlist=['Complaint']).Complaint))
    total = total_result.scalar() or 0

    items = []
    for c in complaints:
        items.append(AdminComplaintResponse(
            id=c.id,
            order_id=c.order_id,
            customer_name=c.order.customer.name if c.order and c.order.customer else "Unknown",
            seller_name=c.order.seller.kitchen_name if c.order and c.order.seller else "Unknown",
            complaint_type=c.complaint_type,
            severity=c.severity,
            description=c.description,
            status=c.status,
            resolution=c.resolution,
            created_at=c.created_at,
            updated_at=c.updated_at,
        ))

    return PaginatedResponse.create(items, total, params)