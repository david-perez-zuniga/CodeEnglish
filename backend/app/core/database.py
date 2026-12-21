from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings

# URL de la base de datos
SQLALCHEMY_DATABASE_URL = settings.database_url

# Creamos el engine asíncrono
engine = create_async_engine(
    SQLALCHEMY_DATABASE_URL,
    echo=False,
    pool_pre_ping=True
)

# Fábrica de sesiones asíncronas
SessionLocal = async_sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=AsyncSession
)


# Accedemos a la conexión
async def get_db():
    async with SessionLocal() as session:
        yield session
