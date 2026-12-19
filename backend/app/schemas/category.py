from datetime import datetime
from pydantic import BaseModel, Field


class CategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    icon: str = Field(default="🍽️", max_length=20)
    description: str = Field(default="", max_length=500)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    icon: str | None = Field(default=None, max_length=20)
    description: str | None = Field(default=None, max_length=500)


class CategoryOut(CategoryBase):
    id: str
    created_at: datetime

    model_config = {"from_attributes": True}
