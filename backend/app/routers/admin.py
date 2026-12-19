from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.product import Product
from app.models.category import Category
from app.models.user import User, UserRole
from app.models.order import Order, OrderStatus
from app.schemas.auth import UserOut
from app.routers.orders import _order_to_out
from app.routers.products import _to_out as product_to_out
from app.dependencies.auth import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db), _=Depends(require_admin)):
    total_products = db.query(func.count(Product.id)).scalar() or 0
    total_categories = db.query(func.count(Category.id)).scalar() or 0
    total_customers = db.query(func.count(User.id)).filter(User.role == UserRole.CUSTOMER).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    pending_orders = db.query(func.count(Order.id)).filter(Order.status == OrderStatus.PENDING).scalar() or 0

    total_revenue = (
        db.query(func.coalesce(func.sum(Order.total), 0))
        .filter(Order.status != OrderStatus.CANCELLED)
        .scalar()
    )

    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .order_by(Order.created_at.desc())
        .limit(5)
        .all()
    )

    best_sellers = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.best_seller.is_(True))
        .limit(5)
        .all()
    )

    return {
        "total_products": total_products,
        "total_categories": total_categories,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_revenue": float(total_revenue or 0),
        "recent_orders": [_order_to_out(o) for o in recent_orders],
        "best_selling_products": [product_to_out(p) for p in best_sellers],
    }


@router.get("/customers", response_model=list[UserOut])
def list_customers(db: Session = Depends(get_db), _=Depends(require_admin)):
    return (
        db.query(User)
        .filter(User.role == UserRole.CUSTOMER)
        .order_by(User.created_at.desc())
        .all()
    )
