import uuid
from datetime import datetime, timezone
from typing import List, Optional
from enum import Enum
from sqlalchemy import String, Text, Enum as SQLEnum, Integer, Index
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base, UUIDMixin, TimestampMixin


class DishDiet(str, Enum):
    VEG = "veg"
    NON_VEG = "non-veg"
    VEGAN = "vegan"
    JAIN = "jain"
    GLUTEN_FREE = "gluten-free"


class Dish(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "dishes"

    canonical_name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    aliases: Mapped[List[str]] = mapped_column(JSONB, default=list, nullable=False)
    cuisine: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    diet: Mapped[str] = mapped_column(
        SQLEnum(DishDiet, name="dish_diet", create_constraint=True),
        default=DishDiet.VEG,
        nullable=False,
    )
    typical_price_min: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    typical_price_max: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    # Relationships
    cravings: Mapped[List["Craving"]] = relationship("Craving", back_populates="dish")
    clusters: Mapped[List["Cluster"]] = relationship("Cluster", back_populates="dish")
    listings: Mapped[List["Listing"]] = relationship("Listing", back_populates="dish")

    __table_args__ = (
        Index("ix_dishes_cuisine", "cuisine"),
        Index("ix_dishes_diet", "diet"),
    )