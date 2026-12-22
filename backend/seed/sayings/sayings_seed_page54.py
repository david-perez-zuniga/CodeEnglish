from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "(to) cheat on", "meaning": "Ser infiel", "example": ""},
    {"saying": "Cold shoulders", "meaning": "Ser poco amistoso", "example": ""},
    {"saying": "(to) dress up", "meaning": "Vestir con elegancia", "example": ""},
    {"saying": "Early bird", "meaning": "Madrugador", "example": ""},
    {"saying": "(to) follow up", "meaning": "Dar seguimiento", "example": ""},
    {"saying": "For sure", "meaning": "De seguro", "example": ""},
    {"saying": "(to) have a crush on", "meaning": "Enamorarse tontamente", "example": ""},
    {"saying": "(to) let down", "meaning": "Defraudar", "example": ""},
    {"saying": "Off the record", "meaning": "Confidencialmente", "example": ""},
    {"saying": "On the go", "meaning": "En actividad constante", "example": ""},
    {"saying": "On the house", "meaning": "Por cuenta de la casa", "example": ""},
    {"saying": "Open secret", "meaning": "Secreto a voces", "example": ""},
    {"saying": "Play down", "meaning": "Restar importancia", "example": ""},
    {"saying": "Play around", "meaning": "Divertirse", "example": ""},
    {"saying": "Put on", "meaning": "Fingir", "example": ""},
    {"saying": "Rain or shine", "meaning": "Llueva o truene", "example": ""},
]


async def seed_page_54():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 54)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=54,
                    module_type="sayings",
                    subtitle="Sayings"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 54 already exists with ID: {page.id}")

            existing_stmt = select(Saying).where(Saying.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_sayings = existing_result.scalars().all()

            if existing_sayings:
                print(f"Page 54 already has {len(existing_sayings)} sayings. Skipping...")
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
            print(f"Successfully added {len(saying_data)} sayings to Page 54")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_54())
