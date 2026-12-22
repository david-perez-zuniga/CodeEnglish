from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

verb_data = [
    {"base_form": "Lie", "meaning": "Mentir", "present": "Lie/s", "simple_past": "Lay", "present_part": "Lieing", "past_part": "Lain"},
    {"base_form": "Mean", "meaning": "Significar", "present": "Mean/s", "simple_past": "Meant", "present_part": "Meaning", "past_part": "Meant"},
    {"base_form": "Make", "meaning": "Hacer", "present": "Make/s", "simple_past": "Made", "present_part": "Making", "past_part": "Made"},
    {"base_form": "Meet", "meaning": "Reunirse", "present": "Meet/s", "simple_past": "Met", "present_part": "Meeting", "past_part": "Met"},
    {"base_form": "Pay", "meaning": "Pagar", "present": "Pay/s", "simple_past": "Paid", "present_part": "Paying", "past_part": "Paid"},
    {"base_form": "Put", "meaning": "Poner", "present": "Put/s", "simple_past": "Put", "present_part": "Putting", "past_part": "Put"},
    {"base_form": "Read", "meaning": "Leer", "present": "Read/s", "simple_past": "Read", "present_part": "Reading", "past_part": "Read"},
    {"base_form": "Ride", "meaning": "Montar", "present": "Ride/s", "simple_past": "Rode", "present_part": "Riding", "past_part": "Ridden"},
    {"base_form": "Ring", "meaning": "Sonar", "present": "Ring/s", "simple_past": "Rang", "present_part": "Ringing", "past_part": "Rung"},
    {"base_form": "Run", "meaning": "Correr", "present": "Run/s", "simple_past": "Ran", "present_part": "Running", "past_part": "Run"},
    {"base_form": "Say", "meaning": "Decir", "present": "Say/s", "simple_past": "Said", "present_part": "Saying", "past_part": "Said"},
    {"base_form": "See", "meaning": "Ver", "present": "See/s", "simple_past": "Saw", "present_part": "Seeing", "past_part": "Seen"},
    {"base_form": "Send", "meaning": "Enviar", "present": "Send/s", "simple_past": "Sent", "present_part": "Sending", "past_part": "Sent"},
    {"base_form": "Shine", "meaning": "Brillar", "present": "Shine/s", "simple_past": "Shone", "present_part": "Shining", "past_part": "Shone"},
    {"base_form": "Show", "meaning": "Mostrar", "present": "Show/s", "simple_past": "Showed", "present_part": "Showing", "past_part": "Shown"},
    {"base_form": "Sit", "meaning": "Sentar", "present": "Sit/s", "simple_past": "Sat", "present_part": "Sitting", "past_part": "Sat"},
    {"base_form": "Sleep", "meaning": "Dormir", "present": "Sleep/s", "simple_past": "Slept", "present_part": "Sleeping", "past_part": "Slept"},
    {"base_form": "Speak", "meaning": "Hablar", "present": "Speak/s", "simple_past": "Spoke", "present_part": "Speaking", "past_part": "Spoken"},
    {"base_form": "Spend", "meaning": "Gastar", "present": "Spend/s", "simple_past": "Spent", "present_part": "Spending", "past_part": "Spent"},
    {"base_form": "Stand", "meaning": "Permanecer de pie", "present": "Stand/s", "simple_past": "Stood", "present_part": "Standing", "past_part": "Stood"},
    {"base_form": "Sell", "meaning": "Vender", "present": "Sell/s", "simple_past": "Sold", "present_part": "Selling", "past_part": "Sold"},
    {"base_form": "Set", "meaning": "Poner, fijar", "present": "Set/s", "simple_past": "Set", "present_part": "Setting", "past_part": "Set"},
    {"base_form": "Sing", "meaning": "Cantar", "present": "Sing/s", "simple_past": "Sang", "present_part": "Singing", "past_part": "Sung"},
    {"base_form": "Strike", "meaning": "Golpear", "present": "Strike/s", "simple_past": "Struck", "present_part": "Striking", "past_part": "Struck"},
    {"base_form": "Swim", "meaning": "Nadar", "present": "Swim/s", "simple_past": "Swam", "present_part": "Swimming", "past_part": "Swum"},
    {"base_form": "Teach", "meaning": "Enseñar", "present": "Teach/es", "simple_past": "Taught", "present_part": "Teaching", "past_part": "Taught"},
    {"base_form": "Throw", "meaning": "Echar, arrojar", "present": "Throw/s", "simple_past": "Threw", "present_part": "Throwing", "past_part": "Thrown"},
    {"base_form": "Understand", "meaning": "Entender", "present": "Understand/s", "simple_past": "Understood", "present_part": "Understanding", "past_part": "Understood"},
    {"base_form": "Win", "meaning": "Ganar", "present": "Win/s", "simple_past": "Won", "present_part": "Winning", "past_part": "Won"},
    {"base_form": "Write", "meaning": "Escribir", "present": "Write/s", "simple_past": "Wrote", "present_part": "Writing", "past_part": "Written"},

]


async def seed_page_37():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 37)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=37,
                    module_type="verbs",
                    subtitle="Irregular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 37 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 37 already has {len(existing_verbs)} verbs. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in verb_data:
                verb = Verb(
                    pages_id=page.id,
                    page_number=page.page_number,
                    base_form=item["base_form"],
                    meaning=item["meaning"],
                    present=item["present"],
                    simple_past=item["simple_past"],
                    present_part=item["present_part"],
                    past_part=item["past_part"]
                )
                session.add(verb)

            await session.commit()
            print(f"Successfully added {len(verb_data)} verbs to Page 37")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_37())
