import uuid
from datetime import datetime, timezone
from typing import List, Optional
from enum import Enum
from sqlalchemy import String, Text, ForeignKey, Enum as SQLEnum, Integer, Numeric, Boolean, Index, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base, UUIDMixin, TimestampMixin


class OrderStatus(str, Enum):
    RESERVED = "RESERVED"
    CONFIRMED = "CONFIRMED"
    PREPARING = "PREPARING"
    READY = "READY"
    OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY"
    READY_FOR_PICKUP = "READY_FOR_PICKUP"
    FULFILLED = "FULFILLED"
    CANCELLED = "CANCELLED"
    REFUNDED = "REFUNDED"


class FulfilmentMethod(str, Enum):
    DELIVERY = "delivery"
    PICKUP = "pickup"


class Order(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "orders"

    customer_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    offer_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("offers.id"), nullable=True, index=True
    )
    food_drop_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("food_drops.id"), nullable=True, index=True
    )
    quantity: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    item_amount: Mapped[int] = mapped_column(Integer, nullable=False)
    platform_fee: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    delivery_fee: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_amount: Mapped[int] = mapped_column(Integer, nullable=False)
    fulfilment_method: Mapped[str] = mapped_column(
        SQLEnum(FulfilmentMethod, name="fulfilment_method", create_constraint=True),
        nullable=False,
    )
    pickup_reference: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, unique=True)
    status: Mapped[str] = mapped_column(
        SQLEnum(OrderStatus, name="order_status", create_constraint=True),
        default=OrderStatus.RESERVED,
        nullable=False,
        index=True,
    )
    idempotency_key: Mapped[str] = mapped_column(String(100), nullable=False, unique=True, index=True)

    # Relationships
    customer: Mapped["User"] = relationship("User", back_populates="orders_as_customer", foreign_keys=[customer_id])
    seller: Mapped["Seller"] = relationship("Seller", back_populates="orders", foreign_keys=[seller_id])
    offer: Mapped[Optional["Offer"]] = relationship("Offer", back_populates="orders")
    food_drop: Mapped[Optional["FoodDrop"]] = relationship("FoodDrop", back_populates="orders")
    events: Mapped[List["OrderEvent"]] = relationship("OrderEvent", back_populates="order", order_by="OrderEvent.event_time")
    review: Mapped[Optional["Review"]] = relationship("Review", back_populates="order", uselist=False)

    __table_args__ = (
        Index("ix_orders_customer_id", "customer_id"),
        Index("ix_orders_seller_id", "seller_id"),
        Index("ix_orders_offer_id", "offer_id"),
        Index("ix_orders_status", "status"),
        Index("ix_orders_idempotency_key", "idempotency_key", unique=True),
    )


class OrderEvent(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "order_events"

    order_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False, index=True
    )
    previous_status: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    new_status: Mapped[str] = mapped_column(String(50), nullable=False)
    actor_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True
    )
    event_time: Mapped[datetime] = mapped_column(default=lambda: datetime.now(timezone.utc), nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    order: Mapped["Order"] = relationship("Order", back_populates="events")
    actor: Mapped[Optional["User"]] = relationship("User")

    __table_args__ = (
        Index("ix_order_events_order_id", "order_id"),
        Index("ix_order_events_event_time", "event_time"),
    )


class Review(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "reviews"

    order_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("orders.id"), unique=True, nullable=False, index=True
    )
    customer_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    rating: Mapped[int] = mapped_column(Integer, nullable=False)  # 1-5
    tags: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    review_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    order: Mapped["Order"] = relationship("Order", back_populates="review")
    customer: Mapped["User"] = relationship("User", back_populates="reviews")
    seller: Mapped["Seller"] = relationship("Seller", back_populates="reviews")

    __table_args__ = (
        Index("ix_reviews_seller_id", "seller_id"),
        Index("ix_reviews_customer_id", "customer_id"),
    )


class ComplaintType(str, Enum):
    FOOD_QUALITY = "FOOD_QUALITY"
    HYGIENE = "HYGIENE"
    MISSING_ITEMS = "MISSING_ITEMS"
    LATE_FULFILMENT = "LATE_FULFILMENT"
    SELLER_CANCELLATION = "SELLER_CANCELLATION"
    OTHER = "OTHER"


class ComplaintSeverity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ComplaintStatus(str, Enum):
    OPEN = "OPEN"
    IN_REVIEW = "IN_REVIEW"
    RESOLVED = "RESOLVED"
    REJECTED = "REJECTED"


class Complaint(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "complaints"

    order_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("orders.id"), nullable=False, index=True
    )
    customer_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    complaint_type: Mapped[str] = mapped_column(
        SQLEnum(ComplaintType, name="complaint_type", create_constraint=True),
        nullable=False,
    )
    severity: Mapped[str] = mapped_column(
        SQLEnum(ComplaintSeverity, name="complaint_severity", create_constraint=True),
        default=ComplaintSeverity.MEDIUM,
        nullable=False,
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(
        SQLEnum(ComplaintStatus, name="complaint_status", create_constraint=True),
        default=ComplaintStatus.OPEN,
        nullable=False,
        index=True,
    )
    resolution: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    resolved_by: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True
    )
    resolved_at: Mapped[Optional[datetime]] = mapped_column(nullable=True)

    # Relationships
    order: Mapped["Order"] = relationship("Order")
    customer: Mapped["User"] = relationship("User", back_populates="complaints", foreign_keys=[customer_id])
    seller: Mapped["Seller"] = relationship("Seller", back_populates="complaints")

    __table_args__ = (
        Index("ix_complaints_order_id", "order_id"),
        Index("ix_complaints_seller_id", "seller_id"),
        Index("ix_complaints_status", "status"),
    )


class NotificationType(str, Enum):
    CRAVING_MATCHED = "CRAVING_MATCHED"
    CRAVING_JOINED = "CRAVING_JOINED"
    OFFER_RECEIVED = "OFFER_RECEIVED"
    OFFER_SUBMITTED = "OFFER_SUBMITTED"
    RESERVATION_CONFIRMED = "RESERVATION_CONFIRMED"
    BATCH_CONFIRMED = "BATCH_CONFIRMED"
    BATCH_CANCELLED = "BATCH_CANCELLED"
    ORDER_PREPARING = "ORDER_PREPARING"
    ORDER_READY = "ORDER_READY"
    ORDER_FULFILLED = "ORDER_FULFILLED"
    COMPLAINT_UPDATE = "COMPLAINT_UPDATE"


class Notification(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "notifications"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    notification_type: Mapped[str] = mapped_column(
        SQLEnum(NotificationType, name="notification_type", create_constraint=True),
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    payload: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="notifications")

    __table_args__ = (
        Index("ix_notifications_user_id", "user_id"),
        Index("ix_notifications_read", "read"),
    )


class Forecast(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "forecasts"

    offer_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("offers.id"), unique=True, nullable=False, index=True
    )
    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    confirmed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    pending: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    estimated_extra: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    suggested_quantity: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    range_low: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    range_high: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    confidence: Mapped[str] = mapped_column(String(20), default="LOW", nullable=False)
    inputs_json: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    accepted_quantity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    accepted_at: Mapped[Optional[datetime]] = mapped_column(nullable=True)

    # Relationships
    offer: Mapped["Offer"] = relationship("Offer", back_populates="forecast")
    seller: Mapped["Seller"] = relationship("Seller", back_populates="batches")

    __table_args__ = (
        Index("ix_forecasts_offer_id", "offer_id"),
        Index("ix_forecasts_seller_id", "seller_id"),
    )