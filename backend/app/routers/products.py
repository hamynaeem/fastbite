import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.config import settings
from app.models.product import Product
from app.models.category import Category
from app.schemas.product import ProductCreate, ProductUpdate, ProductOut
from app.dependencies.auth import require_admin

router = APIRouter(prefix="/api/products", tags=["Products"])


def _to_out(p: Product) -> ProductOut:
    return ProductOut(
        id=p.id,
        name=p.name,
        description=p.description,
        price=float(p.price),
        discount_price=float(p.discount_price) if p.discount_price is not None else None,
        category_id=p.category_id,
        category_name=p.category.name if p.category else "",
        image=p.image,
        featured=p.featured,
        best_seller=p.best_seller,
        available=p.available,
        stock=p.stock,
        rating=float(p.rating),
        prep_time=p.prep_time,
        created_at=p.created_at,
    )


@router.get("", response_model=list[ProductOut])
def list_products(
    search: str | None = Query(default=None),
    category_id: str | None = Query(default=None),
    featured: bool | None = Query(default=None),
    available_only: bool = Query(default=False),
    sort: str = Query(default="default"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=200),
    db: Session = Depends(get_db),
):
    q = db.query(Product).options(joinedload(Product.category))

    if available_only:
        q = q.filter(Product.available.is_(True))
    if category_id and category_id != "all":
        q = q.filter(Product.category_id == category_id)
    if featured is not None:
        q = q.filter(Product.featured.is_(featured))
    if search:
        term = f"%{search.strip()}%"
        q = q.filter(Product.name.ilike(term) | Product.description.ilike(term))

    if sort == "price-asc":
        q = q.order_by(Product.price.asc())
    elif sort == "price-desc":
        q = q.order_by(Product.price.desc())
    elif sort == "rating":
        q = q.order_by(Product.rating.desc())
    else:
        q = q.order_by(Product.created_at.desc())

    items = q.offset(skip).limit(limit).all()
    return [_to_out(p) for p in items]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    p = db.query(Product).options(joinedload(Product.category)).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return _to_out(p)


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    cat = db.query(Category).filter(Category.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=400, detail="Invalid category_id")

    p = Product(
        name=payload.name.strip(),
        description=payload.description.strip(),
        price=payload.price,
        discount_price=payload.discount_price,
        category_id=payload.category_id,
        image=payload.image,
        featured=payload.featured,
        best_seller=payload.best_seller,
        available=payload.available,
        stock=payload.stock,
        rating=payload.rating,
        prep_time=payload.prep_time,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    p.category = cat
    return _to_out(p)


@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    p = db.query(Product).options(joinedload(Product.category)).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")

    data = payload.model_dump(exclude_unset=True)
    if "category_id" in data:
        cat = db.query(Category).filter(Category.id == data["category_id"]).first()
        if not cat:
            raise HTTPException(status_code=400, detail="Invalid category_id")
    if "discount_price" in data and data["discount_price"] == 0:
        data["discount_price"] = None

    for k, v in data.items():
        setattr(p, k, v)

    db.commit()
    db.refresh(p)
    return _to_out(p)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(p)
    db.commit()


@router.post("/upload-image")
async def upload_product_image(
    file: UploadFile = File(...),
    _=Depends(require_admin),
):
    allowed_types = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, WEBP, and GIF images are allowed")

    contents = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    ext = os.path.splitext(file.filename or "img.jpg")[1] or ".jpg"
    filename = f"{uuid.uuid4()}{ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)

    with open(filepath, "wb") as f:
        f.write(contents)

    return {"image_url": f"/uploads/{filename}"}
