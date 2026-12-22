from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Cameroon", "adjective": "Cameroonian", "person": "A cameroonian"},
    {"country": "Canada", "adjective": "Canadian", "person": "A canadian"},
    {"country": "Cape verde islands", "adjective": "Cape verdean", "person": "A cape verdean"},
    {"country": "Chad", "adjective": "Chadian", "person": "A chadian"},
    {"country": "Chile", "adjective": "Chilean", "person": "A chilean"},
    {"country": "China", "adjective": "Chinese", "person": "A chinese"},
    {"country": "Colombia", "adjective": "Colombian", "person": "A colombian"},
    {"country": "Congo", "adjective": "Congolese", "person": "A congolese"},
    {"country": "Costa rica", "adjective": "Costa rican", "person": "A costa rican"},
    {"country": "Croatia", "adjective": "Croat or croatian", "person": "A croat or a croatian"},
    {"country": "Cuba", "adjective": "Cuban", "person": "A cuban"},
    {"country": "Cyprus", "adjective": "Cypriot", "person": "A cypriot"},
    {"country": "Czech republic", "adjective": "Czech", "person": "A czech"},
    {"country": "Denmark", "adjective": "Danish", "person": "A dane"},
    {"country": "Djibouti", "adjective": "Djiboutian", "person": "A djiboutian"},
    {"country": "Dominica", "adjective": "Dominican", "person": "A dominican"},
    {"country": "Dominican republic", "adjective": "Dominican", "person": "A dominican"},
    {"country": "Ecuador", "adjective": "Ecuadorean", "person": "An ecuadorean"},
    {"country": "Egypt", "adjective": "Egyptian", "person": "An egyptian"},
    {"country": "El salvador", "adjective": "Salvadorean", "person": "A salvadorean"},
    {"country": "England", "adjective": "English", "person": "An englishman, an englishwoman"},
    {"country": "Eritrea", "adjective": "Eritrean", "person": "An eritrean"},
    {"country": "Estonia", "adjective": "Estonian", "person": "An estonian"},
    {"country": "Ethiopia", "adjective": "Ethiopian", "person": "An ethiopian"},
    {"country": "Fiji", "adjective": "Fijian", "person": "A fijian"},
    {"country": "Finland", "adjective": "Finnish", "person": "A finn"},
    {"country": "France", "adjective": "French", "person": "A frenchman, a frenchwoman"},
    {"country": "Gabon", "adjective": "Gabonese", "person": "A gabonese"},
    {"country": "Gambia, the", "adjective": "Gambian", "person": "A gambian"},
    {"country": "Georgia", "adjective": "Georgian", "person": "A georgian"},
    {"country": "Germany", "adjective": "German", "person": "A german"},
    {"country": "Ghana", "adjective": "Ghanaian", "person": "A ghanaian"},
    {"country": "Greece", "adjective": "Greek", "person": "A greek"},
    {"country": "Grenada", "adjective": "Grenadian", "person": "A grenadian"},
    {"country": "Guatemala", "adjective": "Guatemalan", "person": "A guatemalan"},
    {"country": "Guinea", "adjective": "Guinean", "person": "A guinean"},
]


async def seed_page_57():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 57)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=57,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 57 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 57 already has {len(existing_countries)} countries. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in country_data:
                country = Country(
                    pages_id=page.id,
                    country=item["country"],
                    adjective=item["adjective"],
                    person=item["person"]
                )
                session.add(country)

            await session.commit()
            print(f"Successfully added {len(country_data)} countries to Page 57")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_57())
