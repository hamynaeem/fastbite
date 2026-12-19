from pydantic import BaseModel, Field
from app.schemas.product import ProductOut


class CartItemAdd(BaseModel):
    product_id: str
    quantity: int = Field(default=1, ge=1, le=50)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=0, le=50)


class CartItemOut(BaseModel):
    id: str
    product: ProductOut
    quantity: int


class CartOut(BaseModel):
    items: list[CartItemOut]
    subtotal: float
    discount_total: float
    delivery_charge: float
    total: float
