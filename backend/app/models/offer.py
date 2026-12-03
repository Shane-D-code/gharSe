import uuid
from datetime import datetime, timezone
from typing import List, Optional
from enum import Enum
from sqlalchemy import String, Text, ForeignKey, Enum as SQLEnum, Integer, Numeric, Boolean, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base, UUIDMixin, TimestampMixin


class OfferStatus(str, Enum):
    SUBMITTED = "SUBMITTED"
    OPEN = "OPEN"
    ACCEPTED = "ACCEPTED"
    BATCH_CONFIRMED = "BATCH_CONFIRMED"
    FULFILLED = "FULFILLED"
    WITHDRAWN = "WITHDRAWN"
    EXPIRED = "EXPIRED"
    REJECTED = "REJECTED"
    CANCELLED = "CANCELLED"


class OfferKind(str, Enum):
    DAILY = "daily"
    DROP = "drop"


class Offer(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "offers"

    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    cluster_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("clusters.id"), nullable=True, index=True
    )
    craving_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("cravings.id"), nullable=True, index=True
    )
    price_per_portion: Mapped[int] = mapped_column(Integer, nullable=False)
    portions_total: Mapped[int] = mapped_column(Integer, nullable=False)
    portions_reserved: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    prep_ready_at: Mapped[datetime] = mapped_column(nullable=False)
    pickup_point: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    delivery_eligible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    ingredients: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    allergens: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    minimum_batch: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    reservation_deadline: Mapped[datetime] = mapped_column(nullable=False)
    status: Mapped[str] = mapped_column(
        SQLEnum(OfferStatus, name="offer_status", create_constraint=True),
        default=OfferStatus.SUBMITTED,
        nullable=False,
        index=True,
    )
    kind: Mapped[str] = mapped_column(
        SQLEnum(OfferKind, name="offer_kind", create_constraint=True),
        default=OfferKind.DAILY,
        nullable=False,
    )
    seller_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    seller: Mapped["Seller"] = relationship("Seller", back_populates="offers")
    cluster: Mapped[Optional["Cluster"]] = relationship("Cluster", back_populates="offers")
    craving: Mapped[Optional["Craving"]] = relationship("Craving", back_populates="offers")
    orders: Mapped[List["Order"]] = relationship("Order", back_populates="offer")
    forecast: Mapped[Optional["Forecast"]] = relationship("Forecast", back_populates="offer", uselist=False)

    __table_args__ = (
        Index("ix_offers_seller_id", "seller_id"),
        Index("ix_offers_cluster_id", "cluster_id"),
        Index("ix_offers_status", "status"),
        Index("ix_offers_prep_ready_at", "prep_ready_at"),
    )


class Listing(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "listings"

    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    dish_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("dishes.id"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    price: Mapped[int] = mapped_column(Integer, nullable=False)
    photo_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    ingredients: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    allergens: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    daily_quantity: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Relationships
    seller: Mapped["Seller"] = relationship("Seller", back_populates="listings")
    dish: Mapped["Dish"] = relationship("Dish", back_populates="listings")

    __table_args__ = (
        Index("ix_listings_seller_id", "seller_id"),
        Index("ix_listings_dish_id", "dish_id"),
        Index("ix_listings_active", "active"),
    )


class FoodDropStatus(str, Enum):
    DRAFT = "DRAFT"
    ACTIVE = "ACTIVE"
    SOLD_OUT = "SOLD_OUT"
    EXPIRED = "EXPIRED"
    CANCELLED = "CANCELLED"


class FoodDrop(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "food_drops"

    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    listing_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("listings.id"), nullable=True
    )
    batch_quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    reserved_quantity: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    price: Mapped[int] = mapped_column(Integer, nullable=False)
    reservation_deadline: Mapped[datetime] = mapped_column(nullable=False, index=True)
    fulfilment_window_from: Mapped[datetime] = mapped_column(nullable=False)
    fulfilment_window_to: Mapped[datetime] = mapped_column(nullable=False)
    minimum_batch: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    status: Mapped[str] = mapped_column(
        SQLEnum(FoodDropStatus, name="food_drop_status", create_constraint=True),
        default=FoodDropStatus.DRAFT,
        nullable=False,
        index=True,
    )
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    cuisine: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    photo_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    ingredients: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    allergens: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    delivery_eligible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    pickup_point: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Relationships
    seller: Mapped["Seller"] = relationship("Seller", back_populates="food_drops")
    listing: Mapped[Optional["Listing"]] = relationship("Listing")
    orders: Mapped[List["Order"]] = relationship("Order", back_populates="food_drop")

    __table_args__ = (
        Index("ix_food_drops_seller_id", "seller_id"),
        Index("ix_food_drops_status", "status"),
        Index("ix_food_drops_reservation_deadline", "reservation_deadline"),
    )