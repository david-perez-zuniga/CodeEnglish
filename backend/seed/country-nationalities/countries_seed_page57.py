from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Cameroon", "adjective": "Cameroonian", "person": "A Cameroonian"},
    {"country": "Canada", "adjective": "Canadian", "person": "A Canadian"},
    {"country": "Cape Verde Islands", "adjective": "Cape Verdean", "person": "A Cape Verdean"},
    {"country": "Chad", "adjective": "Chadian", "person": "A Chadian"},
    {"country": "Chile", "adjective": "Chilean", "person": "A Chilean"},
    {"country": "China", "adjective": "Chinese", "person": "A Chinese"},
    {"country": "Colombia", "adjective": "Colombian", "person": "A Colombian"},
    {"country": "Congo", "adjective": "Congolese", "person": "A Congolese"},
    {"country": "Costa Rica", "adjective": "Costa Rican", "person": "A Costa Rican"},
    {"country": "Croatia", "adjective": "Croat or Croatian", "person": "A Croat or a Croatian"},
    {"country": "Cuba", "adjective": "Cuban", "person": "A Cuban"},
    {"country": "Cyprus", "adjective": "Cypriot", "person": "A Cypriot"},
    {"country": "Czech Republic", "adjective": "Czech", "person": "A Czech"},
    {"country": "Denmark", "adjective": "Danish", "person": "A Dane"},
    {"country": "Djibouti", "adjective": "Djiboutian", "person": "A Djiboutian"},
    {"country": "Dominica", "adjective": "Dominican", "person": "A Dominican"},
    {"country": "Dominican Republic", "adjective": "Dominican", "person": "A Dominican"},
    {"country": "Ecuador", "adjective": "Ecuadorean", "person": "An Ecuadorean"},
    {"country": "Egypt", "adjective": "Egyptian", "person": "An Egyptian"},
    {"country": "El Salvador", "adjective": "Salvadorean", "person": "A Salvadorean"},
    {"country": "England", "adjective": "English", "person": "An Englishman, an Englishwoman"},
    {"country": "Eritrea", "adjective": "Eritrean", "person": "An Eritrean"},
    {"country": "Estonia", "adjective": "Estonian", "person": "An Estonian"},
    {"country": "Ethiopia", "adjective": "Ethiopian", "person": "An Ethiopian"},
    {"country": "Fiji", "adjective": "Fijian", "person": "A Fijian"},
    {"country": "Finland", "adjective": "Finnish", "person": "A Finn"},
    {"country": "France", "adjective": "French", "person": "A Frenchman, a Frenchwoman"},
    {"country": "Gabon", "adjective": "Gabonese", "person": "A Gabonese"},
    {"country": "The Gambia", "adjective": "Gambian", "person": "A Gambian"},
    {"country": "Georgia", "adjective": "Georgian", "person": "A Georgian"},
    {"country": "Germany", "adjective": "German", "person": "A German"},
    {"country": "Ghana", "adjective": "Ghanaian", "person": "A Ghanaian"},
    {"country": "Greece", "adjective": "Greek", "person": "A Greek"},
    {"country": "Grenada", "adjective": "Grenadian", "person": "A Grenadian"},
    {"country": "Guatemala", "adjective": "Guatemalan", "person": "A Guatemalan"},
    {"country": "Guinea", "adjective": "Guinean", "person": "A Guinean"},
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
                    page_number=page.page_number,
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
