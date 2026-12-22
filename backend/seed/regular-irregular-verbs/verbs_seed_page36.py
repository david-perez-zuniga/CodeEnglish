from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

verb_data = [
    {"base_form": "Be", "meaning": "Ser o estar", "present": "Am, is, are", "simple_past": "Was / were", "present_part": "Being", "past_part": "Been"},
    {"base_form": "Become", "meaning": "Llegar a ser, convertirse", "present": "Become/s", "simple_past": "Became", "present_part": "Becoming", "past_part": "Become"},
    {"base_form": "Begin", "meaning": "Comenzar", "present": "Begin/s", "simple_past": "Began", "present_part": "Beginning", "past_part": "Begun"},
    {"base_form": "Blow", "meaning": "Soplar", "present": "Blow/s", "simple_past": "Blew", "present_part": "Blowing", "past_part": "Blown"},
    {"base_form": "Break", "meaning": "Romper", "present": "Break/s", "simple_past": "Broke", "present_part": "Breaking", "past_part": "Broken"},
    {"base_form": "Bring", "meaning": "Traer", "present": "Bring/s", "simple_past": "Brought", "present_part": "Bringing", "past_part": "Brought"},
    {"base_form": "Build", "meaning": "Construir", "present": "Build/s", "simple_past": "Built", "present_part": "Building", "past_part": "Built"},
    {"base_form": "Buy", "meaning": "Comprar", "present": "Buy/s", "simple_past": "Bought", "present_part": "Buying", "past_part": "Bought"},
    {"base_form": "Catch", "meaning": "Agarrar", "present": "Catch/es", "simple_past": "Caught", "present_part": "Catching", "past_part": "Caught"},
    {"base_form": "Come", "meaning": "Venir", "present": "Come/s", "simple_past": "Came", "present_part": "Coming", "past_part": "Come"},
    {"base_form": "Cost", "meaning": "Costar", "present": "Cost/s", "simple_past": "Cost", "present_part": "Costing", "past_part": "Cost"},
    {"base_form": "Cut", "meaning": "Cortar", "present": "Cut/s", "simple_past": "Cut", "present_part": "Cutting", "past_part": "Cut"},
    {"base_form": "Choose", "meaning": "Escoger", "present": "Choose/s", "simple_past": "Chose", "present_part": "Choosing", "past_part": "Chosen"},
    {"base_form": "Do", "meaning": "Hacer", "present": "Do/does", "simple_past": "Did", "present_part": "Doing", "past_part": "Done"},
    {"base_form": "Drink", "meaning": "Beber", "present": "Drink/s", "simple_past": "Drank", "present_part": "Drinking", "past_part": "Drunk"},
    {"base_form": "Drive", "meaning": "Conducir", "present": "Drive/s", "simple_past": "Drove", "present_part": "Driving", "past_part": "Driven"},
    {"base_form": "Draw", "meaning": "Dibujar", "present": "Draw/s", "simple_past": "Drew", "present_part": "Drawing", "past_part": "Drawn"},
    {"base_form": "Eat", "meaning": "Comer", "present": "Eat/s", "simple_past": "Ate", "present_part": "Eating", "past_part": "Eaten"},
    {"base_form": "Fall", "meaning": "Caer", "present": "Fall/s", "simple_past": "Fell", "present_part": "Falling", "past_part": "Fallen"},
    {"base_form": "Find", "meaning": "Encontrar", "present": "Find/s", "simple_past": "Found", "present_part": "Finding", "past_part": "Found"},
    {"base_form": "Feel", "meaning": "Sentir", "present": "Feel/s", "simple_past": "Felt", "present_part": "Feeling", "past_part": "Felt"},
    {"base_form": "Fly", "meaning": "Volar", "present": "Fly/ies", "simple_past": "Flew", "present_part": "Flying", "past_part": "Flown"},
    {"base_form": "Forget", "meaning": "Olvidar", "present": "Forget/s", "simple_past": "Forgot", "present_part": "Forgetting", "past_part": "Forgotten"},
    {"base_form": "Freeze", "meaning": "Congelar", "present": "Freeze/s", "simple_past": "Froze", "present_part": "Freezing", "past_part": "Frozen"},
    {"base_form": "Fight", "meaning": "Pelear", "present": "Fight/s", "simple_past": "Fought", "present_part": "Fighting", "past_part": "Fought"},
    {"base_form": "Get", "meaning": "Lograr", "present": "Get/s", "simple_past": "Got", "present_part": "Getting", "past_part": "Gotten"},
    {"base_form": "Give", "meaning": "Dar", "present": "Give/s", "simple_past": "Gave", "present_part": "Giving", "past_part": "Given"},
    {"base_form": "Go", "meaning": "Ir", "present": "Go/goes", "simple_past": "Went", "present_part": "Going", "past_part": "Gone"},
    {"base_form": "Grow", "meaning": "Crecer", "present": "Grow/s", "simple_past": "Grew", "present_part": "Growing", "past_part": "Grown"},
    {"base_form": "Have", "meaning": "Tener", "present": "Have/has", "simple_past": "Had", "present_part": "Having", "past_part": "Had"},
    {"base_form": "Hear", "meaning": "Oir", "present": "Hear/s", "simple_past": "Heard", "present_part": "Hearing", "past_part": "Heard"},
    {"base_form": "Hold", "meaning": "Agarrar", "present": "Hold/s", "simple_past": "Held", "present_part": "Holding", "past_part": "Held"},
    {"base_form": "Hurt", "meaning": "Lastimar", "present": "Hurt/s", "simple_past": "Hurt", "present_part": "Hurting", "past_part": "Hurt"},
    {"base_form": "Hit", "meaning": "Pegar", "present": "Hit/s", "simple_past": "Hit", "present_part": "Hitting", "past_part": "Hit"},
    {"base_form": "Keep", "meaning": "Guardar", "present": "Keep/s", "simple_past": "Kept", "present_part": "Keeping", "past_part": "Kept"},
    {"base_form": "Know", "meaning": "Conocer", "present": "Know/s", "simple_past": "Knew", "present_part": "Knowing", "past_part": "Known"},
    {"base_form": "Leave", "meaning": "Dejar", "present": "Leave/s", "simple_past": "Left", "present_part": "Leaving", "past_part": "Left"},
    {"base_form": "Lend", "meaning": "Dar prestado", "present": "Lend/s", "simple_past": "Lent", "present_part": "Lending", "past_part": "Lent"},
    {"base_form": "Let", "meaning": "Permitir", "present": "Let/s", "simple_past": "Let", "present_part": "Letting", "past_part": "Let"},
    {"base_form": "Lose", "meaning": "Perder", "present": "Lose/s", "simple_past": "Lost", "present_part": "Losing", "past_part": "Lost"},

]


async def seed_page_36():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 36)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=36,
                    module_type="verbs",
                    subtitle="Irregular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 36 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 36 already has {len(existing_verbs)} verbs. Skipping...")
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
            print(f"Successfully added {len(verb_data)} verbs to Page 36")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_36())
