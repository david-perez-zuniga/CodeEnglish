from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "Once and for all", "meaning": "De una vez y para siempre", "example": ""},
    {"saying": "(to) stop beating around the bush", "meaning": "Dejarse de cuentos", "example": ""},
    {"saying": "Saying and doing are two different things", "meaning": "Del dicho al hecho hay mucho trecho", "example": ""},
    {"saying": "No sooner said than done", "meaning": "Dicho y hecho", "example": ""},
    {"saying": "The pot called the kettle black", "meaning": "El comal le dice a la olla", "example": ""},
    {"saying": "Where there's smoke, there's fire", "meaning": "Donde hubo fuego cenizas quedan", "example": ""},
    {"saying": "The unexpected always happens", "meaning": "Donde menos se piensa, ocurre", "example": ""},
    {"saying": "(to) make insinuation", "meaning": "Hacer indirectas", "example": ""},
    {"saying": "(to) be about time", "meaning": "Ser hora de", "example": ""},
    {"saying": "Against time", "meaning": "En contra del tiempo", "example": ""},
    {"saying": "All ears", "meaning": "Todo oido", "example": ""},
    {"saying": "All eyes", "meaning": "Todo ojos", "example": ""},
    {"saying": "All set", "meaning": "Listo", "example": ""},
    {"saying": "As yet", "meaning": "Hasta ahora", "example": ""},
    {"saying": "At the tip of the tongue", "meaning": "En la punta de la lengua", "example": ""},
    {"saying": "(to) bank on", "meaning": "Contar con", "example": ""},
    {"saying": "(to) boil down", "meaning": "Resumir", "example": ""},
    {"saying": "Blind date", "meaning": "Cita a ciegas", "example": ""},
    {"saying": "Bread and butter", "meaning": "Lo fundamental", "example": ""},
    {"saying": "(to) branch out", "meaning": "Diversificar", "example": ""},
    {"saying": "Big shot", "meaning": "Una persona importante", "example": ""},
    {"saying": "By heart", "meaning": "De memoria", "example": ""},
    {"saying": "(to) cash in", "meaning": "Canjear", "example": ""},
]


async def seed_page_53():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 53)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=53,
                    module_type="sayings",
                    subtitle="Sayings"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 53 already exists with ID: {page.id}")

            existing_stmt = select(Saying).where(Saying.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_sayings = existing_result.scalars().all()

            if existing_sayings:
                print(f"Page 53 already has {len(existing_sayings)} sayings. Skipping...")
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
            print(f"Successfully added {len(saying_data)} sayings to Page 53")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_53())
