from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "Man proposes god disposes", "meaning": "Donde el hombre propone, dios dispone", "example": "He planned every detail of the trip, but man proposes, God disposes, and the flight was canceled."},
    {"saying": "Never in my born days", "meaning": "Nunca en mi perra vida", "example": "Never in my born days have I seen such a stubborn mule."},
    {"saying": "In the twinkling of an eye", "meaning": "En un abrir y cerrar de ojos", "example": "The magician made the coin vanish in the twinkling of an eye."},
    {"saying": "Quick as a wink", "meaning": "En un dos por tres", "example": "The nurse answered the bell quick as a wink."},
    {"saying": "(to) be between the devil and the deep blue sea", "meaning": "Entre la espada y la pared", "example": "If she tells the truth she loses her job, and if she lies she loses her friend; she is between the devil and the deep blue sea."},
    {"saying": "That's a horse of different color", "meaning": "Es harina de otro costal", "example": "He said he would pay us back, but then he disappeared—that's a horse of different color."},
    {"saying": "(to) have a screw loose", "meaning": "Tenes un tornillo flojo", "example": "He keeps talking to his umbrella, so he must have a screw loose."},
    {"saying": "(to) be superfluous", "meaning": "Estar de sobra", "example": "Her constant reminders were superfluous because everyone had already read the instructions."},
    {"saying": "The leopard doesn't change its spots", "meaning": "Genio y figura hasta la sepultura", "example": "He promised to reform, but the leopard doesn't change its spots."},
    {"saying": "(to) decieve", "meaning": "Dar gato por liebre", "example": "The salesman tried to deceive us by selling a damaged watch as brand new."},
    {"saying": "(to) make trouble", "meaning": "Dar guerra", "example": "The new puppy made trouble by chewing up all the slippers."},
    {"saying": "(to) wind", "meaning": "Dar cuerda a....", "example": "Every morning my grandfather winds the old clock before breakfast."},
    {"saying": "(to) acknowledge", "meaning": "Dar la razon a alguien", "example": "After the experiment succeeded, she had to acknowledge that her colleague was right."},
    {"saying": "(to) take for granted", "meaning": "Darlo por hecho", "example": "We often take for granted the clean water that flows from our taps."},
    {"saying": "Full to the brim", "meaning": "Hasta el tope", "example": "The pitcher was full to the brim with fresh lemonade."},
    {"saying": "Willingly", "meaning": "De buena gana", "example": "She willingly agreed to help her neighbor carry the groceries upstairs."},
    {"saying": "Without warning", "meaning": "De buenas a primeras", "example": "The storm hit the coast without warning, forcing everyone indoors."},
    {"saying": "From head to tail", "meaning": "De cabo a rabo", "example": "The dog shook itself from head to tail after jumping into the river."},
    {"saying": "The bigger they are, the harder they fall", "meaning": "Todo lo que sube baja", "example": "The famous champion lost in the first round, reminding everyone that the bigger they are, the harder they fall."},
    {"saying": "Overnight", "meaning": "De la noche a la mañana", "example": "The small bakery became famous overnight after a food blogger reviewed it."},
    {"saying": "Unwillingly", "meaning": "De mala gana", "example": "He unwillingly handed over his phone when the teacher asked."},
    {"saying": "Crumby", "meaning": "De mala muerte", "example": "They spent the night in a crumby motel with broken lights and thin towels."},
    {"saying": "Purely by chance", "meaning": "De pura casualidad", "example": "I found my old classmate at the airport purely by chance."},
    {"saying": "Like father, like son", "meaning": "De tal palo tal astilla", "example": "Both he and his boy love restoring old cars; like father, like son."},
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
                    page_number=page.page_number,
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
