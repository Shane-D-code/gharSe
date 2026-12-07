"""User and Area models."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any

from enum import Enum

from sqlalchemy import (
    String, Text, ForeignKey, Enum as SQLEnum, Integer, Boolean, Index
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, UUIDMixin, TimestampMixin


class UserRole(str, Enum):
    CUSTOMER = "CUSTOMER"
    SELLER = "SELLER"
    ADMIN = "ADMIN"


class User(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "users"

    supabase_user_id: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=True, index=True)
    phone: Mapped[str] = mapped_column(String(50), unique=True, nullable=True, index=True)
    role: Mapped[str] = mapped_column(
        SQLEnum(UserRole, name="user_role", create_constraint=True),
        default=UserRole.CUSTOMER,
        nullable=False,
    )
    area_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("areas.id"), nullable=True, index=True
    )
    dietary_preferences: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    cuisine_preferences: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    consent_flags: Mapped[Dict[str, Any]] = mapped_column(JSONB, default=dict, nullable=False)
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)

    # Relationships
    area: Mapped["Area"] = relationship("Area", back_populates="users")
    seller_profile: Mapped["Seller"] = relationship("Seller", back_populates="user", uselist=False)
    cravings: Mapped[List["Craving"]] = relationship("Craving", back_populates="customer")
    orders_as_customer: Mapped[List["Order"]] = relationship("Order", back_populates="customer", foreign_keys="Order.customer_id")
    orders_as_seller: Mapped[List["Order"]] = relationship("Order", back_populates="seller", foreign_keys="Order.seller_id")
    reviews: Mapped[List["Review"]] = relationship("Review", back_populates="customer")
    complaints: Mapped[List["Complaint"]] = relationship("Complaint", back_populates="customer")
    notifications: Mapped[List["Notification"]] = relationship("Notification", back_populates="user")

    __table_args__ = (
        Index("ix_users_supabase_user_id", "supabase_user_id"),
        Index("ix_users_email", "email"),
        Index("ix_users_phone", "phone"),
        Index("ix_users_role", "role"),
    )


class Area(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "areas"

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    city: Mapped[str] = mapped_column(String(100), default="Bengaluru", nullable=False)
    state: Mapped[str] = mapped_column(String(100), default="Karnataka", nullable=False)
    latitude: Mapped[float] = mapped_column(nullable=True)
    longitude: Mapped[float] = mapped_column(nullable=True)

    # Relationships
    users: Mapped[List["User"]] = relationship("User", back_populates="area")
    sellers: Mapped[List["Seller"]] = relationship("Seller", back_populates="area")
    clusters: Mapped[List["Cluster"]] = relationship("Cluster", back_populates="area")

    __table_args__ = (
        Index("ix_areas_name_city", "name", "city", unique=True),
    )