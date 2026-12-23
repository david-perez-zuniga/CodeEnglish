import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.core.database import get_db
from app.main import app
from app.models.base import Base

# URL de base de datos
SQLALCHEMY_DATABASE_URL = settings.database_ram_url

# Creamos el engine para la base de datos en la RAM
engine_test = create_async_engine(
        SQLALCHEMY_DATABASE_URL,
        echo=False)

# Fabrica de sesiones asíncronas
TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine_test,
    class_=AsyncSession
)


# Función para crear base de datos
@pytest.fixture(autouse=True)
async def setup_database():
    async with engine_test.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    yield

    async with engine_test.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


# Función para sesión de base de datos para el override
async def override_get_db():
    async with TestingSessionLocal() as session:
        yield session


# Función que usa el client para testears
@pytest.fixture
def client():
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client


# Cliente con sesión iniciada (header Authorization con token válido)
@pytest.fixture
def auth_client(client):
    created = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Tester",
            "lastname": "User",
            "birth_date": "2000-01-01",
            "email": "tester01@example.com",
            "username": "tester01",
            "password": "password123",
            "confirm_password": "password123",
        },
    )
    assert created.status_code == 201, created.text

    login = client.post(
        "/api/v1/auth/login", json={"username": "tester01", "password": "password123"}
    )
    assert login.status_code == 200, login.text
    token = login.json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token}"})
    return client
