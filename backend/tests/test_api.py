import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base, get_db
from app.main import app
from app.services.seed import seed_initial_data
from app.config import settings

SQLALCHEMY_TEST_URL = "sqlite:///./test_fastbite.db"
engine = create_engine(SQLALCHEMY_TEST_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="module", autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    seed_initial_data(db)
    db.close()
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_cors_allows_frontend_origin():
    res = client.get(
        "/api/health",
        headers={"Origin": "http://127.0.0.1:4300"},
    )
    assert res.status_code == 200
    assert res.headers["access-control-allow-origin"] == "http://127.0.0.1:4300"


def test_customer_register_and_login():
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Test Customer",
            "email": "testcust@example.com",
            "password": "password123",
            "phone": "555-0100",
            "address": "123 Test St",
        },
    )
    assert reg.status_code == 201
    data = reg.json()
    assert data["user"]["email"] == "testcust@example.com"
    assert data["user"]["role"] == "CUSTOMER"
    assert "access_token" in data

    login = client.post(
        "/api/auth/login",
        json={"email": "testcust@example.com", "password": "password123"},
    )
    assert login.status_code == 200
    assert "access_token" in login.json()


def test_admin_auth_and_crud_flow():
    # Login as admin
    login = client.post(
        "/api/auth/login",
        json={"email": settings.ADMIN_EMAIL, "password": settings.ADMIN_PASSWORD},
    )
    assert login.status_code == 200
    admin_token = login.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Create category
    cat_res = client.post(
        "/api/categories",
        json={"name": "Tacos", "icon": "🌮", "description": "Crispy street tacos"},
        headers=admin_headers,
    )
    assert cat_res.status_code == 201
    cat_id = cat_res.json()["id"]

    # Create product
    prod_res = client.post(
        "/api/products",
        json={
            "name": "Spicy Beef Taco",
            "description": "Loaded beef taco",
            "price": 7.99,
            "category_id": cat_id,
            "image": "https://example.com/taco.jpg",
            "featured": True,
            "available": True,
        },
        headers=admin_headers,
    )
    assert prod_res.status_code == 201
    prod_id = prod_res.json()["id"]

    # Customer adds to cart and places order
    cust_login = client.post(
        "/api/auth/login",
        json={"email": "testcust@example.com", "password": "password123"},
    )
    cust_token = cust_login.json()["access_token"]
    cust_headers = {"Authorization": f"Bearer {cust_token}"}

    cart_res = client.post(
        "/api/cart/items",
        json={"product_id": prod_id, "quantity": 2},
        headers=cust_headers,
    )
    assert cart_res.status_code == 200
    assert len(cart_res.json()["items"]) == 1

    order_res = client.post(
        "/api/orders",
        json={
            "customer_name": "Test Customer",
            "phone": "555-0100",
            "address": "123 Test St",
        },
        headers=cust_headers,
    )
    assert order_res.status_code == 201
    order_id = order_res.json()["id"]
    assert order_res.json()["status"] == "PENDING"

    # Admin updates order status
    status_res = client.patch(
        f"/api/admin/orders/{order_id}/status",
        json={"status": "CONFIRMED"},
        headers=admin_headers,
    )
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "CONFIRMED"

    # Admin dashboard stats
    dash_res = client.get("/api/admin/dashboard", headers=admin_headers)
    assert dash_res.status_code == 200
    assert dash_res.json()["total_orders"] >= 1
