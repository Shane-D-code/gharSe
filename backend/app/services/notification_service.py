from typing import List, Optional, Dict, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.order import Notification, NotificationType
from app.core.config import get_settings


class NotificationService:
    """Service for creating and managing notifications."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_notification(
        self,
        user_id: UUID,
        notification_type: NotificationType,
        title: str,
        message: str,
        payload: Optional[Dict[str, Any]] = None,
    ) -> Notification:
        """Create a new notification."""
        notification = Notification(
            user_id=user_id,
            notification_type=notification_type,
            title=title,
            message=message,
            payload=payload or {},
            read=False,
        )

        self.db.add(notification)
        await db.commit()
        await db.refresh(notification)

        return notification

    async def notify_craving_matched(self, customer_id: UUID, cluster_id: UUID, dish: str):
        await self.create_notification(
            user_id=customer_id,
            notification_type=NotificationType.CRAVING_MATCHED,
            title="Demand circle updated",
            message=f"Your craving for {dish} has been matched with nearby neighbours.",
            payload={"cluster_id": str(cluster_id), "dish": dish},
        )

    async def notify_offer_received(self, customer_id: UUID, offer_id: UUID, dish: str, chef_name: str):
        await self.create_notification(
            user_id=customer_id,
            notification_type=NotificationType.OFFER_RECEIVED,
            title=f"New offer for {dish}",
            message=f"{chef_name} is offering {dish}. Check it out!",
            payload={"offer_id": str(offer_id), "dish": dish},
        )

    async def notify_reservation_confirmed(self, customer_id: UUID, order_id: UUID, dish: str):
        await self.create_notification(
            user_id=customer_id,
            notification_type=NotificationType.RESERVATION_CONFIRMED,
            title="Portion reserved",
            message=f"Your reservation for {dish} is confirmed.",
            payload={"order_id": str(order_id), "dish": dish},
        )

    async def notify_batch_confirmed(self, seller_id: UUID, dish: str, quantity: int):
        await self.create_notification(
            user_id=seller_id,
            notification_type=NotificationType.BATCH_CONFIRMED,
            title="Batch confirmed",
            message=f"Your {dish} batch of {quantity} portions is confirmed.",
            payload={"dish": dish, "quantity": quantity},
        )

    async def notify_order_status(self, customer_id: UUID, order_id: UUID, status: str, dish: str):
        status_messages = {
            "PREPARING": "is now being cooked",
            "READY": "is ready for pickup/delivery",
            "OUT_FOR_DELIVERY": "is out for delivery",
            "FULFILLED": "has been delivered",
        }
        message = status_messages.get(status, f"status updated to {status}")

        await self.create_notification(
            user_id=customer_id,
            notification_type=NotificationType.ORDER_PREPARING,
            title=f"Order update: {dish}",
            message=f"Your {dish} {message}.",
            payload={"order_id": str(order_id), "status": status},
        )


async def create_notification(
    db: AsyncSession,
    user_id: UUID,
    notification_type: NotificationType,
    title: str,
    message: str,
    payload: Optional[Dict[str, Any]] = None,
) -> Notification:
    """Convenience function to create notification."""
    service = NotificationService(db)
    return await service.create_notification(user_id, notification_type, title, message, payload)