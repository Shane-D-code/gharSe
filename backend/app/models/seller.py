"""Seller and SellerDocument models."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any

from enum import Enum

from sqlalchemy import (
    String, Text, ForeignKey, Enum as SQLEnum, Integer, Boolean, Numeric, Index
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, UUIDMixin, TimestampMixin


class SellerVerificationStatus(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    SUSPENDED = "SUSPENDED"
    EXPIRED = "EXPIRED"


class Seller(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "sellers"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False, index=True
    )
    kitchen_name: Mapped[str] = mapped_column(String(255), nullable=False)
    contact: Mapped[str] = mapped_column(String(255), nullable=False)
    area_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("areas.id"), nullable=True, index=True
    )
    cuisines: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    daily_capacity: Mapped[int] = mapped_column(Integer, default=24, nullable=False)
    service_radius_km: Mapped[float] = mapped_column(Numeric(5, 2), default=3.0, nullable=False)
    fssai_number: Mapped[str] = mapped_column(String(100), nullable=True)
    verification_status: Mapped[str] = mapped_column(
        SQLEnum(SellerVerificationStatus, name="seller_verification_status", create_constraint=True),
        default=SellerVerificationStatus.PENDING,
        nullable=False,
        index=True,
    )
    verified_at: Mapped[datetime] = mapped_column(nullable=True)
    document_expiry: Mapped[datetime] = mapped_column(nullable=True)
    hygiene_declaration: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    rating_average: Mapped[float] = mapped_column(Numeric(3, 2), default=0.0, nullable=False)
    reliability_score: Mapped[float] = mapped_column(Numeric(3, 2), default=1.0, nullable=False)
    is_suspended: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="seller_profile")
    area: Mapped["Area"] = relationship("Area", back_populates="sellers")
    documents: Mapped[List["SellerDocument"]] = relationship("SellerDocument", back_populates="seller")
    offers: Mapped[List["Offer"]] = relationship("Offer", back_populates="seller")
    listings: Mapped[List["Listing"]] = relationship("Listing", back_populates="seller")
    food_drops: Mapped[List["FoodDrop"]] = relationship("FoodDrop", back_populates="seller")
    orders: Mapped[List["Order"]] = relationship("Order", back_populates="seller", foreign_keys="Order.seller_id")
    batches: Mapped[List["Forecast"]] = relationship("Forecast", back_populates="seller")
    reviews: Mapped[List["Review"]] = relationship("Review", back_populates="seller")
    complaints: Mapped[List["Complaint"]] = relationship("Complaint", back_populates="seller")


class SellerDocument(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "seller_documents"

    seller_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sellers.id"), nullable=False, index=True
    )
    document_type: Mapped[str] = mapped_column(String(100), nullable=False)
    storage_path: Mapped[str] = mapped_column(String(500), nullable=False)
    review_status: Mapped[str] = mapped_column(
        SQLEnum(SellerVerificationStatus, name="doc_review_status", create_constraint=True),
        default=SellerVerificationStatus.PENDING,
        nullable=False,
    )
    reviewed_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True
    )
    rejection_reason: Mapped[str] = mapped_column(Text, nullable=True)
    uploaded_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(timezone.utc), nullable=False)
    expiry_date: Mapped[datetime] = mapped_column(nullable=True)

    # Relationships
    seller: Mapped["Seller"] = relationship("Seller", back_populates="documents")

    __table_args__ = (
        Index("ix_seller_documents_seller_id", "seller_id"),
        Index("ix_seller_documents_review_status", "review_status"),
    )