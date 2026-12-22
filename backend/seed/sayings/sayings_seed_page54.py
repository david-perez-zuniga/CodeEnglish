from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "(to) cheat on", "meaning": "Ser infiel", "example": "She found out that her boyfriend had been cheating on her for months."},
    {"saying": "Cold shoulders", "meaning": "Ser poco amistoso", "example": "The new neighbors greeted us with cold shoulders and never invited us inside."},
    {"saying": "(to) dress up", "meaning": "Vestir con elegancia", "example": "They dressed up in their finest suits for the awards ceremony."},
    {"saying": "Early bird", "meaning": "Madrugador", "example": "The early bird catches the worm, so he arrives at the market before dawn."},
    {"saying": "(to) follow up", "meaning": "Dar seguimiento", "example": "The nurse called the patient to follow up after the surgery."},
    {"saying": "For sure", "meaning": "De seguro", "example": "I don't know for sure whether the train arrives at noon."},
    {"saying": "(to) have a crush on", "meaning": "Enamorarse tontamente", "example": "He has had a crush on his classmate since the first day of school."},
    {"saying": "(to) let down", "meaning": "Defraudar", "example": "I promised to help with the move, and I won't let you down."},
    {"saying": "Off the record", "meaning": "Confidencialmente", "example": "Off the record, the manager admitted that the deadline was unrealistic."},
    {"saying": "On the go", "meaning": "En actividad constante", "example": "With three kids and a full-time job, she is always on the go."},
    {"saying": "On the house", "meaning": "Por cuenta de la casa", "example": "The owner apologized for the delay and offered dessert on the house."},
    {"saying": "Open secret", "meaning": "Secreto a voces", "example": "Their engagement was an open secret long before the official announcement."},
    {"saying": "Play down", "meaning": "Restar importancia", "example": "The company tried to play down the impact of the recall."},
    {"saying": "Play around", "meaning": "Divertirse", "example": "The kids were told not to play around near the busy road."},
    {"saying": "Put on", "meaning": "Fingir", "example": "She put on a cheerful smile even though she was exhausted."},
    {"saying": "Rain or shine", "meaning": "Llueva o truene", "example": "The outdoor concert will go ahead rain or shine."},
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
                    page_number=page.page_number,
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
