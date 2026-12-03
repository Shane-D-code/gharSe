from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from app.core.dependencies import get_db, get_current_user, require_customer, require_admin
from app.models.order import Complaint, ComplaintStatus, Order
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_complaint(
    order_id: UUID,
    complaint_type: str,
    severity: str = "MEDIUM",
    description: str = "",
    user: "User" = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """Create a complaint for an order."""
    result = await db.execute(
        select(Order).where(Order.id == order_id, Order.customer_id == user.id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    complaint = Complaint(
        order_id=order_id,
        customer_id=user.id,
        seller_id=order.seller_id,
        complaint_type=complaint_type,
        severity=severity,
        description=description,
        status=ComplaintStatus.OPEN,
    )

    db.add(complaint)
    await db.commit()
    await db.refresh(complaint)

    # If critical severity, flag seller
    if severity == "CRITICAL":
        seller_result = await db.execute(
            select(__import__('app.models.seller', fromlist=['Seller']).Seller).where(
                __import__('app.models.seller', fromlist=['Seller']).Seller.id == order.seller_id
            )
        )
        seller = seller_result.scalar_one_or_none()
        if seller:
            seller.is_suspended = True
            await db.commit()

    return {"id": str(complaint.id), "message": "Complaint submitted successfully"}


@router.get("/mine", response_model=PaginatedResponse[dict])
async def list_my_complaints(
    params: PaginationParams = Depends(),
    user: "User" = Depends(require_customer),
    db: AsyncSession = Depends(get_db),
):
    """List current user's complaints."""
    result = await db.execute(
        select(Complaint)
        .where(Complaint.customer_id == user.id)
        .order_by(Complaint.created_at.desc())
        .offset(params.offset)
        .limit(params.limit)
    )
    complaints = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Complaint).where(Complaint.customer_id == user.id)
    )
    total = total_result.scalar() or 0

    items = []
    for c in complaints:
        items.append({
            "id": str(c.id),
            "order_id": str(c.order_id),
            "complaint_type": c.complaint_type,
            "severity": c.severity,
            "description": c.description,
            "status": c.status,
            "resolution": c.resolution,
            "created_at": c.created_at.isoformat(),
        })

    return PaginatedResponse.create(items, total, params)


# Admin endpoints
@router.get("/admin/list", response_model=PaginatedResponse[dict])
async def list_all_complaints(
    params: PaginationParams = Depends(),
    status_filter: Optional[str] = Query(None),
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """List all complaints (admin)."""
    query = select(Complaint).options(selectinload(Complaint.order))

    if status_filter:
        query = query.where(Complaint.status == status_filter)

    query = query.order_by(Complaint.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    complaints = result.scalars().all()

    total_result = await db.execute(select(func.count()).select_from(Complaint))
    total = total_result.scalar() or 0

    items = []
    for c in complaints:
        items.append({
            "id": str(c.id),
            "order_id": str(c.order_id),
            "customer_name": c.order.customer.name if c.order and c.order.customer else "Unknown",
            "seller_name": c.order.seller.kitchen_name if c.order and c.order.seller else "Unknown",
            "complaint_type": c.complaint_type,
            "severity": c.severity,
            "description": c.description,
            "status": c.status,
            "resolution": c.resolution,
            "created_at": c.created_at.isoformat(),
        })

    return PaginatedResponse.create(items, total, params)


@router.patch("/admin/{complaint_id}", response_model=dict)
async def update_complaint(
    complaint_id: UUID,
    status: str = Query(..., pattern="^(IN_REVIEW|RESOLVED|REJECTED)$"),
    resolution: str = "",
    admin: "User" = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Update complaint status (admin)."""
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()

    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    complaint.status = status
    complaint.resolution = resolution
    complaint.resolved_by = admin.id
    complaint.resolved_at = datetime.now(timezone.utc)

    await db.commit()

    return {"id": str(complaint.id), "message": "Complaint updated successfully"}