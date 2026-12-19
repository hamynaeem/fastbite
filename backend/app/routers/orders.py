import uuid
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.payment import Payment
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.restaurant_setting import RestaurantSetting
from app.models.user import User, UserRole
from app.schemas.order import OrderCreate, OrderStatusUpdate, OrderOut, OrderItemOut
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(tags=["Orders"])


def _order_to_out(o: Order) -> OrderOut:
    return OrderOut(
        id=o.id,
        order_number=o.order_number,
        customer_id=o.customer_id,
        customer_name=o.customer_name,
        phone=o.phone,
        address=o.address,
        subtotal=float(o.subtotal),
        delivery_charge=float(o.delivery_charge),
        total=float(o.total),
        payment_method=o.payment.payment_method if o.payment else "Cash on Delivery",
        payment_status=o.payment.payment_status if o.payment else "PENDING",
        status=o.status,
        items=[
            OrderItemOut(
                id=i.id,
                product_id=i.product_id,
                product_name=i.product_name,
                unit_price=float(i.unit_price),
                quantity=i.quantity,
                image=i.image,
            )
            for i in o.items
        ],
        created_at=o.created_at,
    )


@router.post("/api/orders", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def place_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.product))
        .filter(Cart.user_id == current_user.id)
        .first()
    )
    if not cart or not cart.items:
        raise HTTPException(status_code=400, detail="Your cart is empty")

    setting = db.query(RestaurantSetting).first()
    delivery_charge = setting.delivery_charges if setting else Decimal("2.99")

    subtotal = Decimal("0.00")
    order_items: list[OrderItem] = []

    for ci in cart.items:
        product: Product | None = ci.product
        if not product or not product.available:
            raise HTTPException(status_code=400, detail=f"Product '{product.name if product else ci.product_id}' is unavailable")
        unit_price = product.discount_price if product.discount_price is not None else product.price
        subtotal += unit_price * ci.quantity
        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                unit_price=unit_price,
                quantity=ci.quantity,
                image=product.image,
            )
        )

    total = subtotal + delivery_charge
    order_number = f"ORD-{str(uuid.uuid4())[:6].upper()}"

    order = Order(
        order_number=order_number,
        customer_id=current_user.id,
        customer_name=payload.customer_name.strip(),
        phone=payload.phone.strip(),
        address=payload.address.strip(),
        subtotal=subtotal,
        delivery_charge=delivery_charge,
        total=total,
        status=OrderStatus.PENDING,
        items=order_items,
    )
    db.add(order)
    db.flush()

    payment = Payment(
        order_id=order.id,
        payment_method="Cash on Delivery",
        payment_status="PENDING",
        amount=total,
    )
    db.add(payment)

    # Clear cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()

    saved = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.id == order.id)
        .first()
    )
    return _order_to_out(saved)


@router.get("/api/orders/my-orders", response_model=list[OrderOut])
def my_orders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    orders = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.customer_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return [_order_to_out(o) for o in orders]


@router.get("/api/orders/{order_id}", response_model=OrderOut)
def get_order(
    order_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if current_user.role != UserRole.ADMIN and order.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    return _order_to_out(order)


@router.get("/api/admin/orders", response_model=list[OrderOut])
def admin_list_orders(
    status_filter: OrderStatus | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    q = db.query(Order).options(joinedload(Order.items), joinedload(Order.payment))
    if status_filter:
        q = q.filter(Order.status == status_filter)
    if search:
        term = f"%{search.strip()}%"
        q = q.filter(Order.order_number.ilike(term) | Order.customer_name.ilike(term))
    orders = q.order_by(Order.created_at.desc()).all()
    return [_order_to_out(o) for o in orders]


@router.patch("/api/admin/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.status = payload.status
    if order.payment and payload.status == OrderStatus.DELIVERED:
        order.payment.payment_status = "PAID"

    db.commit()
    db.refresh(order)
    return _order_to_out(order)
