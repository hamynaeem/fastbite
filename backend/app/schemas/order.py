from datetime import datetime
from pydantic import BaseModel, Field
from app.models.order import OrderStatus


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=5, max_length=40)
    address: str = Field(..., min_length=5, max_length=500)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderItemOut(BaseModel):
    id: str
    product_id: str | None = None
    product_name: str
    unit_price: float
    quantity: int
    image: str


class OrderOut(BaseModel):
    id: str
    order_number: str
    customer_id: str
    customer_name: str
    phone: str
    address: str
    subtotal: float
    delivery_charge: float
    total: float
    payment_method: str
    payment_status: str
    status: OrderStatus
    items: list[OrderItemOut]
    created_at: datetime
