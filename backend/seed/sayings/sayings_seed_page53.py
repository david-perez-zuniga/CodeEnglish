from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "Once and for all", "meaning": "De una vez y para siempre", "example": "Let's settle this argument once and for all before the meeting starts."},
    {"saying": "(to) stop beating around the bush", "meaning": "Dejarse de cuentos", "example": "Stop beating around the bush and tell me directly what went wrong."},
    {"saying": "Saying and doing are two different things", "meaning": "Del dicho al hecho hay mucho trecho", "example": "He talks about saving money, but saying and doing are two different things."},
    {"saying": "No sooner said than done", "meaning": "Dicho y hecho", "example": "She asked for a cup of tea, and no sooner said than done, it was on the table."},
    {"saying": "The pot called the kettle black", "meaning": "El comal le dice a la olla", "example": "When the messy roommate accused me of being untidy, the pot called the kettle black."},
    {"saying": "Where there's smoke, there's fire", "meaning": "Donde hubo fuego cenizas quedan", "example": "The rumors about the merger grew louder, and where there's smoke, there's fire."},
    {"saying": "The unexpected always happens", "meaning": "Donde menos se piensa, ocurre", "example": "We planned an outdoor wedding with a backup tent, but the unexpected always happens and the tent leaked."},
    {"saying": "(to) make insinuation", "meaning": "Hacer indirectas", "example": "He made an insinuation that she had copied the report, but he had no proof."},
    {"saying": "(to) be about time", "meaning": "Ser hora de", "example": "It's about time you called me—I was starting to worry."},
    {"saying": "Against time", "meaning": "En contra del tiempo", "example": "The paramedics raced against time to reach the injured hiker before nightfall."},
    {"saying": "All ears", "meaning": "Todo oido", "example": "Tell us what happened at the party; we're all ears."},
    {"saying": "All eyes", "meaning": "Todo ojos", "example": "All eyes were on the bride as she walked down the aisle."},
    {"saying": "All set", "meaning": "Listo", "example": "Our bags are packed and the car is loaded, so we're all set for the trip."},
    {"saying": "As yet", "meaning": "Hasta ahora", "example": "The laboratory results haven't arrived as yet, so the doctor can't confirm the diagnosis."},
    {"saying": "At the tip of the tongue", "meaning": "En la punta de la lengua", "example": "I can picture the actor's face, but his name is at the tip of my tongue."},
    {"saying": "(to) bank on", "meaning": "Contar con", "example": "You can bank on her to keep a secret."},
    {"saying": "(to) boil down", "meaning": "Resumir", "example": "The whole debate boils down to whether we can afford the new building."},
    {"saying": "Blind date", "meaning": "Cita a ciegas", "example": "She agreed to a blind date with a friend's cousin and they got along surprisingly well."},
    {"saying": "Bread and butter", "meaning": "Lo fundamental", "example": "Small plumbing repairs are the bread and butter of his business."},
    {"saying": "(to) branch out", "meaning": "Diversificar", "example": "After ten years in baking, the café branched out into catering."},
    {"saying": "Big shot", "meaning": "Una persona importante", "example": "Ever since he became a big shot at the bank, he drives a luxury car."},
    {"saying": "By heart", "meaning": "De memoria", "example": "The children recited the poem by heart in front of the whole school."},
    {"saying": "(to) cash in", "meaning": "Canjear", "example": "He decided to cash in his frequent flyer miles for a free flight."},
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
                    page_number=page.page_number,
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
