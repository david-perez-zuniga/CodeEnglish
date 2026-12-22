from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

verb_data = [
    {"base_form": "Split", "meaning": "Partir en dos", "present": "Split/s", "simple_past": "Split", "present_part": "Splitting", "past_part": "Split"},
    {"base_form": "Spoil", "meaning": "Estropear", "present": "Spoil/s", "simple_past": "Spoilt", "present_part": "Spoling", "past_part": "Spoilt"},
    {"base_form": "Stink", "meaning": "Heder", "present": "Stink/s", "simple_past": "Stank", "present_part": "Stinking", "past_part": "Stank"},
    {"base_form": "Stride", "meaning": "Dar pasos largos", "present": "Stride/s", "simple_past": "Strode", "present_part": "Striding", "past_part": "Stridden"},
    {"base_form": "String", "meaning": "Amarrar", "present": "String/s", "simple_past": "Strung", "present_part": "Stringing", "past_part": "Strung"},
    {"base_form": "Strive", "meaning": "Esforzarse", "present": "Strive/s", "simple_past": "Strove", "present_part": "Striving", "past_part": "Striven"},
    {"base_form": "Thrive", "meaning": "Prosperar", "present": "Thrive/s", "simple_past": "Throve", "present_part": "Thriving", "past_part": "Thriven"},
    {"base_form": "Swear", "meaning": "Jurar", "present": "Swear/s", "simple_past": "Swore", "present_part": "Swearing", "past_part": "Sworn"},
    {"base_form": "Sweep", "meaning": "Barrer", "present": "Sweep/s", "simple_past": "Swept", "present_part": "Sweeping", "past_part": "Swept"},

]


async def seed_page_39():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 39)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=39,
                    module_type="verbs",
                    subtitle="Irregular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 39 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 39 already has {len(existing_verbs)} verbs. Skipping...")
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
            print(f"Successfully added {len(verb_data)} verbs to Page 39")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_39())
