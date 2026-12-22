from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "Man proposes god disposes", "meaning": "Donde el hombre propone, dios dispone", "example": ""},
    {"saying": "Never in my born days", "meaning": "Nunca en mi perra vida", "example": ""},
    {"saying": "In the twinkling of an eye", "meaning": "En un abrir y cerrar de ojos", "example": ""},
    {"saying": "Quick as a wink", "meaning": "En un dos por tres", "example": ""},
    {"saying": "(to) be between the devil and the deep blue sea", "meaning": "Entre la espada y la pared", "example": ""},
    {"saying": "That's a horse of different color", "meaning": "Es harina de otro costal", "example": ""},
    {"saying": "(to) have a screw loose", "meaning": "Tenes un tornillo flojo", "example": ""},
    {"saying": "(to) be superfluous", "meaning": "Estar de sobra", "example": ""},
    {"saying": "The leopard doesn't change its spots", "meaning": "Genio y figura hasta la sepultura", "example": ""},
    {"saying": "(to) decieve", "meaning": "Dar gato por liebre", "example": ""},
    {"saying": "(to) make trouble", "meaning": "Dar guerra", "example": ""},
    {"saying": "(to) wind", "meaning": "Dar cuerda a....", "example": ""},
    {"saying": "(to) acknowledge", "meaning": "Dar la razon a alguien", "example": ""},
    {"saying": "(to) take for granted", "meaning": "Darlo por hecho", "example": ""},
    {"saying": "Full to the brim", "meaning": "Hasta el tope", "example": ""},
    {"saying": "Willingly", "meaning": "De buena gana", "example": ""},
    {"saying": "Without warning", "meaning": "De buenas a primeras", "example": ""},
    {"saying": "From head to tail", "meaning": "De cabo a rabo", "example": ""},
    {"saying": "The bigger they are, the harder they fall", "meaning": "Todo lo que sube baja", "example": ""},
    {"saying": "Overnight", "meaning": "De la noche a la mañana", "example": ""},
    {"saying": "Unwillingly", "meaning": "De mala gana", "example": ""},
    {"saying": "Crumby", "meaning": "De mala muerte", "example": ""},
    {"saying": "Purely by chance", "meaning": "De pura casualidad", "example": ""},
    {"saying": "Like father, like son", "meaning": "De tal palo tal astilla", "example": ""},
]


async def seed_page_52():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 52)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=52,
                    module_type="sayings",
                    subtitle="Sayings"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 52 already exists with ID: {page.id}")

            existing_stmt = select(Saying).where(Saying.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_sayings = existing_result.scalars().all()

            if existing_sayings:
                print(f"Page 52 already has {len(existing_sayings)} sayings. Skipping...")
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
            print(f"Successfully added {len(saying_data)} sayings to Page 52")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_52())
