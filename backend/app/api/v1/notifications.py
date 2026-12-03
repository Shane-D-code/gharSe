from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from uuid import UUID
from typing import List, Optional
from app.core.dependencies import get_db, get_current_user
from app.models.order import Notification
from app.schemas.common import PaginationParams, PaginatedResponse

router = APIRouter()


@router.get("", response_model=PaginatedResponse[dict])
async def list_notifications(
    params: PaginationParams = Depends(),
    unread_only: bool = Query(False),
    user: "User" = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List user notifications."""
    query = select(Notification).where(Notification.user_id == user.id)

    if unread_only:
        query = query.where(Notification.read == False)

    query = query.order_by(Notification.created_at.desc()).offset(params.offset).limit(params.limit)
    result = await db.execute(query)
    notifications = result.scalars().all()

    total_result = await db.execute(
        select(func.count()).select_from(Notification).where(Notification.user_id == user.id)
    )
    total = total_result.scalar() or 0

    items = []
    for n in notifications:
        items.append({
            "id": str(n.id),
            "type": n.notification_type,
            "title": n.title,
            "message": n.message,
            "payload": n.payload,
            "read": n.read,
            "created_at": n.created_at.isoformat(),
        })

    return PaginatedResponse.create(items, total, params)


@router.get("/unread-count", response_model=dict)
async def get_unread_count(
    user: "User" = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get unread notification count."""
    result = await db.execute(
        select(func.count()).select_from(Notification).where(
            Notification.user_id == user.id,
            Notification.read == False,
        )
    )
    count = result.scalar() or 0
    return {"count": count}


@router.patch("/{notification_id}/read", response_model=dict)
async def mark_notification_read(
    notification_id: UUID,
    user: "User" = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark notification as read."""
    result = await db.execute(
        select(Notification).where(Notification.id == notification_id, Notification.user_id == user.id)
    )
    notification = result.scalar_one_or_none()

    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")

    notification.read = True
    await db.commit()

    return {"message": "Notification marked as read"}


@router.patch("/read-all", response_model=dict)
async def mark_all_read(
    user: "User" = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark all notifications as read."""
    await db.execute(
        Notification.__table__.update()
        .where(Notification.user_id == user.id, Notification.read == False)
        .values(read=True)
    )
    await db.commit()
    return {"message": "All notifications marked as read"}