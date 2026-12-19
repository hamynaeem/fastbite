from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.restaurant_setting import RestaurantSetting
from app.models.user import User
from app.schemas.cart import CartItemAdd, CartItemUpdate, CartItemOut, CartOut
from app.routers.products import _to_out
from app.dependencies.auth import get_current_user

router = APIRouter(prefix="/api/cart", tags=["Cart"])


def _get_or_create_cart(db: Session, user_id: str) -> Cart:
    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.product).joinedload(Product.category))
        .filter(Cart.user_id == user_id)
        .first()
    )
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart


def _build_cart_out(db: Session, cart: Cart) -> CartOut:
    setting = db.query(RestaurantSetting).first()
    delivery = float(setting.delivery_charges) if setting else 2.99

    items_out: list[CartItemOut] = []
    subtotal = 0.0
    discount_total = 0.0

    for ci in cart.items:
        if not ci.product:
            continue
        unit_price = float(ci.product.discount_price or ci.product.price)
        orig_price = float(ci.product.price)
        subtotal += unit_price * ci.quantity
        if ci.product.discount_price is not None and ci.product.discount_price < ci.product.price:
            discount_total += (orig_price - unit_price) * ci.quantity
        items_out.append(CartItemOut(id=ci.id, product=_to_out(ci.product), quantity=ci.quantity))

    delivery_charge = delivery if len(items_out) > 0 else 0.0
    return CartOut(
        items=items_out,
        subtotal=round(subtotal, 2),
        discount_total=round(discount_total, 2),
        delivery_charge=round(delivery_charge, 2),
        total=round(subtotal + delivery_charge, 2),
    )


@router.get("", response_model=CartOut)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cart = _get_or_create_cart(db, current_user.id)
    return _build_cart_out(db, cart)


@router.post("/items", response_model=CartOut)
def add_to_cart(
    payload: CartItemAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product or not product.available:
        raise HTTPException(status_code=400, detail="Product is unavailable")

    cart = _get_or_create_cart(db, current_user.id)
    existing = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.product_id == product.id).first()
    if existing:
        existing.quantity += payload.quantity
    else:
        db.add(CartItem(cart_id=cart.id, product_id=product.id, quantity=payload.quantity))

    db.commit()
    cart = _get_or_create_cart(db, current_user.id)
    return _build_cart_out(db, cart)


@router.put("/items/{item_id}", response_model=CartOut)
def update_cart_item(
    item_id: str,
    payload: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart = _get_or_create_cart(db, current_user.id)
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.cart_id == cart.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if payload.quantity <= 0:
        db.delete(item)
    else:
        item.quantity = payload.quantity
    db.commit()
    cart = _get_or_create_cart(db, current_user.id)
    return _build_cart_out(db, cart)


@router.delete("/items/{item_id}", response_model=CartOut)
def remove_cart_item(
    item_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart = _get_or_create_cart(db, current_user.id)
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.cart_id == cart.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    cart = _get_or_create_cart(db, current_user.id)
    return _build_cart_out(db, cart)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cart = _get_or_create_cart(db, current_user.id)
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
