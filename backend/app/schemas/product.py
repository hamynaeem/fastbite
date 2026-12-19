from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, model_validator


class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=180)
    description: str = Field(default="")
    price: Decimal = Field(..., gt=0)
    discount_price: Decimal | None = Field(default=None, gt=0)
    category_id: str
    image: str = Field(default="")
    featured: bool = False
    best_seller: bool = False
    available: bool = True
    stock: int = Field(default=100, ge=0)
    rating: Decimal = Field(default=Decimal("4.80"), ge=0, le=5)
    prep_time: str = Field(default="12-15 min", max_length=40)

    @model_validator(mode="after")
    def validate_discount(self):
        if self.discount_price is not None and self.discount_price >= self.price:
            raise ValueError("discount_price must be less than price")
        return self


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=180)
    description: str | None = None
    price: Decimal | None = Field(default=None, gt=0)
    discount_price: Decimal | None = Field(default=None, ge=0)
    category_id: str | None = None
    image: str | None = None
    featured: bool | None = None
    best_seller: bool | None = None
    available: bool | None = None
    stock: int | None = Field(default=None, ge=0)
    rating: Decimal | None = Field(default=None, ge=0, le=5)
    prep_time: str | None = Field(default=None, max_length=40)


class ProductOut(BaseModel):
    id: str
    name: str
    description: str
    price: float
    discount_price: float | None = None
    category_id: str
    category_name: str = ""
    image: str
    featured: bool
    best_seller: bool
    available: bool
    stock: int
    rating: float
    prep_time: str
    created_at: datetime

    model_config = {"from_attributes": True}
