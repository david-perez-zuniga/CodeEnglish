from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "At your service", "meaning": "A sus ordenes", "example": ""},
    {"saying": "Clothes don't make the man", "meaning": "Aunque la mona se vista de seda mona se queda", "example": ""},
    {"saying": "(to) look for knots in a bulrush", "meaning": "Buscarle tres pies al gato", "example": ""},
    {"saying": "(to) the letter / thoroughly", "meaning": "Al pie de la letra", "example": ""},
    {"saying": "Better bend than break", "meaning": "Mas vale rodear que rodar", "example": ""},
    {"saying": "Heads or tails", "meaning": "Cara o sol", "example": ""},
    {"saying": "Goose flesh", "meaning": "Carne de gallina", "example": ""},
    {"saying": "(to) pass the buck or (to) shift responsibility", "meaning": "Caerle el muerto", "example": ""},
    {"saying": "Seeing is believing", "meaning": "Ver para creer", "example": ""},
    {"saying": "As you make your bed, so you must lie in it", "meaning": "Con la vara que mides así serás medido", "example": ""},
    {"saying": "Mum's the word", "meaning": "Mide tus palabras", "example": ""},
    {"saying": "(to) be caught in the act", "meaning": "Con las manos en la masa", "example": ""},
    {"saying": "Whither thou guest ... i love cottage", "meaning": "Más vale atole con risas que chocolate con lágrimas", "example": ""},
    {"saying": "According to cocker", "meaning": "Como dios manda", "example": ""},
    {"saying": "Come hell or high water", "meaning": "Contra viento y marea", "example": ""},
    {"saying": "(to) think something over", "meaning": "Consultar con la almohada", "example": ""},
    {"saying": "(to) be rumored", "meaning": "Regar la bola", "example": ""},
    {"saying": "(to) cost a mint", "meaning": "Costar un ojo de la cara", "example": ""},
    {"saying": "(to) bring a stiff price", "meaning": "Costar un ojo de la cara", "example": ""},
    {"saying": "(to) remain indifferent", "meaning": "Cruzarse de brazo", "example": ""},
    {"saying": "(to) set the fox to get the geese", "meaning": "Ponerle el queso al raton", "example": ""},
    {"saying": "A man is known by the company he keeps", "meaning": "Dime con quien andas y te dire quien eres", "example": ""},
    {"saying": "God willing or i hope so", "meaning": "Dios mediante", "example": ""},
    {"saying": "(to) go all out", "meaning": "Tirar la casa por la venta", "example": ""},
    {"saying": "(to) swear a blue streak", "meaning": "Hechar sapos y culebra", "example": ""},
]


async def seed_page_51():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 51)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=51,
                    module_type="sayings",
                    subtitle="Sayings"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 51 already exists with ID: {page.id}")

            existing_stmt = select(Saying).where(Saying.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_sayings = existing_result.scalars().all()

            if existing_sayings:
                print(f"Page 51 already has {len(existing_sayings)} sayings. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in saying_data:
                saying = Saying(
                    pages_id=page.id,
                    saying=item["saying"],
                    meaning=item["meaning"],
                    example=item["example"]
                )
                session.add(saying)

            await session.commit()
            print(f"Successfully added {len(saying_data)} sayings to Page 51")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_51())
