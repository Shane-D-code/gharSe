import uuid
from datetime import datetime, date, time, timezone
from typing import Optional, List
from enum import Enum
from sqlalchemy import String, Text, ForeignKey, Enum as SQLEnum, Integer, Numeric, Boolean, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base, UUIDMixin, TimestampMixin
from pgvector.sqlalchemy import Vector


class CravingStatus(str, Enum):
    DRAFT = "DRAFT"
    POSTED = "POSTED"
    CLUSTERED = "CLUSTERED"
    OFFERS_RECEIVED = "OFFERS_RECEIVED"
    RESERVED = "RESERVED"
    FULFILLED = "FULFILLED"
    CANCELLED = "CANCELLED"
    EXPIRED = "EXPIRED"
    UNMATCHED = "UNMATCHED"


class FulfilmentType(str, Enum):
    DELIVERY = "delivery"
    PICKUP = "pickup"
    BOTH = "both"


class Craving(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "cravings"

    customer_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    raw_text: Mapped[str] = mapped_column(Text, nullable=False)
    dish_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("dishes.id"), nullable=True, index=True
    )
    dish_text: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    cuisine: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    style: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    diet: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    budget_min: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    budget_max: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    portions: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    requested_date: Mapped[Optional[date]] = mapped_column(nullable=True, index=True)
    time_from: Mapped[Optional[time]] = mapped_column(nullable=True)
    time_to: Mapped[Optional[time]] = mapped_column(nullable=True)
    fulfilment: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    parse_confidence: Mapped[float] = mapped_column(Numeric(3, 2), default=0.0, nullable=False)
    embedding: Mapped[Optional[List[float]]] = mapped_column(Vector(384), nullable=True)
    status: Mapped[str] = mapped_column(
        SQLEnum(CravingStatus, name="craving_status", create_constraint=True),
        default=CravingStatus.DRAFT,
        nullable=False,
        index=True,
    )

    # Relationships
    customer: Mapped["User"] = relationship("User", back_populates="cravings")
    dish: Mapped[Optional["Dish"]] = relationship("Dish", back_populates="cravings")
    cluster_members: Mapped[List["ClusterMember"]] = relationship("ClusterMember", back_populates="craving")
    offers: Mapped[List["Offer"]] = relationship("Offer", back_populates="craving")

    __table_args__ = (
        Index("ix_cravings_customer_id", "customer_id"),
        Index("ix_cravings_dish_id", "dish_id"),
        Index("ix_cravings_requested_date", "requested_date"),
        Index("ix_cravings_status", "status"),
        Index("ix_cravings_embedding", "embedding", postgresql_using="ivfflat", postgresql_with={"lists": 100}),
    )


class ClusterStatus(str, Enum):
    GATHERING = "GATHERING"
    READY = "READY"
    CLOSED = "CLOSED"


class Cluster(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "clusters"

    dish_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("dishes.id"), nullable=False, index=True
    )
    area_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("areas.id"), nullable=False, index=True
    )
    window_from: Mapped[datetime] = mapped_column(nullable=False, index=True)
    window_to: Mapped[datetime] = mapped_column(nullable=False)
    budget_p25: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    budget_p75: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    customer_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_portions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(
        SQLEnum(ClusterStatus, name="cluster_status", create_constraint=True),
        default=ClusterStatus.GATHERING,
        nullable=False,
        index=True,
    )

    # Relationships
    dish: Mapped["Dish"] = relationship("Dish", back_populates="clusters")
    area: Mapped["Area"] = relationship("Area", back_populates="clusters")
    members: Mapped[List["ClusterMember"]] = relationship("ClusterMember", back_populates="cluster")
    offers: Mapped[List["Offer"]] = relationship("Offer", back_populates="cluster")

    __table_args__ = (
        Index("ix_clusters_dish_area_window", "dish_id", "area_id", "window_from"),
        Index("ix_clusters_status", "status"),
    )


class ClusterMember(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "cluster_members"

    cluster_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("clusters.id"), nullable=False, index=True
    )
    craving_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("cravings.id"), nullable=False, index=True
    )
    joined_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    cluster: Mapped["Cluster"] = relationship("Cluster", back_populates="members")
    craving: Mapped["Craving"] = relationship("Craving", back_populates="cluster_members")

    __table_args__ = (
        Index("ix_cluster_members_cluster_craving", "cluster_id", "craving_id", unique=True),
    )