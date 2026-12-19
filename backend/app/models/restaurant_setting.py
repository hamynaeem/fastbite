import uuid
from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import String, Numeric, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


class RestaurantSetting(Base):
    __tablename__ = "restaurant_settings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(120), default="FastBite", nullable=False)
    logo: Mapped[str] = mapped_column(String(50), default="🍔", nullable=False)
    contact_number: Mapped[str] = mapped_column(String(50), default="+1 (800) 555-BITE", nullable=False)
    address: Mapped[str] = mapped_column(String(500), default="450 Culinary Boulevard, Downtown District", nullable=False)
    delivery_charges: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("2.99"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
