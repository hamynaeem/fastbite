from decimal import Decimal
from sqlalchemy.orm import Session
from app.config import settings
from app.models.user import User, UserRole
from app.models.category import Category
from app.models.product import Product
from app.models.restaurant_setting import RestaurantSetting
from app.utils.security import hash_password


def seed_initial_data(db: Session) -> None:
    # 1. Ensure initial Admin account exists
    admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL.lower()).first()
    if not admin:
        db.add(
            User(
                name=settings.ADMIN_NAME,
                email=settings.ADMIN_EMAIL.lower(),
                password_hash=hash_password(settings.ADMIN_PASSWORD),
                role=UserRole.ADMIN,
            )
        )

    # 1b. Ensure demo Customer account exists
    demo_cust = db.query(User).filter(User.email == "alex@example.com").first()
    if not demo_cust:
        db.add(
            User(
                name="Alex Morgan",
                email="alex@example.com",
                password_hash=hash_password("password123"),
                phone="+1 (555) 234-5678",
                address="742 Evergreen Terrace, Apt 4B",
                role=UserRole.CUSTOMER,
            )
        )

    # 2. Ensure default Restaurant Settings exist
    if not db.query(RestaurantSetting).first():
        db.add(RestaurantSetting())

    # 3. Seed Categories & Products if empty
    if db.query(Category).count() == 0:
        categories = [
            Category(name="Burgers", icon="🍔", description="Juicy flame-grilled beef & crispy chicken burgers"),
            Category(name="Pizza", icon="🍕", description="Hand-tossed stone-baked pizzas with rich toppings"),
            Category(name="Fries", icon="🍟", description="Golden crispy fries & loaded cheese fries"),
            Category(name="Sandwiches", icon="🥪", description="Toasted club & grilled panini sandwiches"),
            Category(name="Shawarma", icon="🌯", description="Authentic spiced wraps with garlic sauce"),
            Category(name="Drinks", icon="🥤", description="Chilled sodas, shakes & fresh lemonades"),
            Category(name="Desserts", icon="🍰", description="Warm brownies, sundaes & sweet treats"),
        ]
        db.add_all(categories)
        db.flush()

        cat_map = {c.name: c.id for c in categories}
        products = [
            Product(
                name="Double Smash Cheeseburger",
                description="Two seared beef patties, melted aged cheddar, caramelized onions, house pickles, and smoky FastBite sauce.",
                price=Decimal("11.99"),
                discount_price=Decimal("9.49"),
                category_id=cat_map["Burgers"],
                image="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
                featured=True,
                best_seller=True,
            ),
            Product(
                name="Crispy Nashville Hot Chicken",
                description="Buttermilk-brined crispy chicken breast glazed in Nashville hot oil with crunchy slaw.",
                price=Decimal("10.49"),
                category_id=cat_map["Burgers"],
                image="https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80",
                featured=True,
                best_seller=True,
            ),
            Product(
                name="Pepperoni Feast Pizza",
                description="12-inch hand-stretched dough, San Marzano tomato sauce, mozzarella, and double pepperoni.",
                price=Decimal("15.99"),
                discount_price=Decimal("13.49"),
                category_id=cat_map["Pizza"],
                image="https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80",
                featured=True,
                best_seller=True,
            ),
            Product(
                name="Loaded Cheese & Jalapeño Fries",
                description="Crispy golden skin-on fries smothered in warm cheddar sauce and diced jalapeños.",
                price=Decimal("6.49"),
                discount_price=Decimal("5.29"),
                category_id=cat_map["Fries"],
                image="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80",
                featured=True,
                best_seller=True,
            ),
            Product(
                name="Classic Chicken Shawarma Wrap",
                description="Marinated rotisserie chicken wrapped in warm pita with toum garlic sauce and pickles.",
                price=Decimal("8.99"),
                category_id=cat_map["Shawarma"],
                image="https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80",
                featured=True,
                best_seller=True,
            ),
            Product(
                name="Fresh Mint Lemonade",
                description="Hand-squeezed lemons blended with fresh garden mint leaves and crushed ice.",
                price=Decimal("3.49"),
                category_id=cat_map["Drinks"],
                image="https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&q=80",
                featured=False,
                best_seller=True,
            ),
            Product(
                name="Warm Fudge Brownie Sundae",
                description="Gooey dark chocolate brownie topped with vanilla gelato and hot caramel drizzle.",
                price=Decimal("6.99"),
                category_id=cat_map["Desserts"],
                image="https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=800&q=80",
                featured=True,
                best_seller=True,
            ),
        ]
        db.add_all(products)

    db.commit()
