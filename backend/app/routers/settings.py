from decimal import Decimal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.restaurant_setting import RestaurantSetting
from app.dependencies.auth import require_admin

router = APIRouter(tags=["Settings"])


class SettingsSchema(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    logo: str = Field(..., min_length=1, max_length=50)
    contact_number: str = Field(..., min_length=4, max_length=50)
    address: str = Field(..., min_length=4, max_length=500)
    delivery_charges: float = Field(..., ge=0)


def _get_or_create_settings(db: Session) -> RestaurantSetting:
    setting = db.query(RestaurantSetting).first()
    if not setting:
        setting = RestaurantSetting()
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting


@router.get("/api/settings", response_model=SettingsSchema)
def get_settings(db: Session = Depends(get_db)):
    s = _get_or_create_settings(db)
    return SettingsSchema(
        name=s.name,
        logo=s.logo,
        contact_number=s.contact_number,
        address=s.address,
        delivery_charges=float(s.delivery_charges),
    )


@router.put("/api/admin/settings", response_model=SettingsSchema)
def update_settings(
    payload: SettingsSchema,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    s = _get_or_create_settings(db)
    s.name = payload.name.strip()
    s.logo = payload.logo.strip()
    s.contact_number = payload.contact_number.strip()
    s.address = payload.address.strip()
    s.delivery_charges = Decimal(str(payload.delivery_charges))
    db.commit()
    db.refresh(s)
    return SettingsSchema(
        name=s.name,
        logo=s.logo,
        contact_number=s.contact_number,
        address=s.address,
        delivery_charges=float(s.delivery_charges),
    )
