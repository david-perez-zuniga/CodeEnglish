from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Vatican city", "adjective": "-", "person": "-"},
    {"country": "Venezuela", "adjective": "Venezuelan", "person": "A venezuelan"},
    {"country": "Vietnam", "adjective": "Vietnamese", "person": "A vietnamese"},
    {"country": "Wales", "adjective": "Welsh", "person": "A welshman, a welshwoman"},
    {"country": "Western samoa", "adjective": "Western samoan", "person": "A western samoan"},
    {"country": "Yemen", "adjective": "Yemeni", "person": "A yemeni"},
    {"country": "Yugoslavia", "adjective": "Yugoslav", "person": "A yugoslav"},
    {"country": "Zaire", "adjective": "Zaïrean", "person": "A zaïrean"},
    {"country": "Zambia", "adjective": "Zambian", "person": "A zambian"},
    {"country": "Zimbabwe", "adjective": "Zimbabwean", "person": "A zimbabwean"},
    {"country": "Algerian", "adjective": "Argelia", "person": "Algerian"},
    {"country": "Argentina", "adjective": "Argentina", "person": "Argentinian"},
    {"country": "Australia", "adjective": "Australia", "person": "Australian"},
    {"country": "Austria", "adjective": "Austria", "person": "Austrian"},
    {"country": "Belgium", "adjective": "Bélgica", "person": "Belgian"},
    {"country": "Brazil", "adjective": "Brasil", "person": "Brazilian"},
    {"country": "Bulgaria", "adjective": "Bulgaria", "person": "Bulgarian"},
    {"country": "Canada", "adjective": "Canadá", "person": "Canadian"},
    {"country": "Chile", "adjective": "Chile", "person": "Chilean"},
    {"country": "China", "adjective": "China", "person": "Chinese"},
    {"country": "Denmark", "adjective": "Dinamarca", "person": "Danish"},
    {"country": "Egypt", "adjective": "Egipto", "person": "Egyptian"},
    {"country": "England", "adjective": "Inglaterra", "person": "English"},
    {"country": "Finland", "adjective": "Finlandia", "person": "Finnish"},
    {"country": "France", "adjective": "Francia", "person": "French"},
    {"country": "Germany", "adjective": "Alemania", "person": "German"},
    {"country": "Great britain", "adjective": "Gran bretaña", "person": "British"},
    {"country": "Greece", "adjective": "Grecia", "person": "Greek"},
    {"country": "Holland", "adjective": "Holanda", "person": "Dutch"},
    {"country": "Netherlands", "adjective": "Paises bajos", "person": "Dutch"},
    {"country": "Hungary", "adjective": "Hungría", "person": "Hungarian"},
    {"country": "India", "adjective": "India", "person": "Indian"},
    {"country": "Iran", "adjective": "Irán", "person": "Iranian"},
    {"country": "Iraq", "adjective": "Iraq", "person": "Iraqi"},
    {"country": "Ireland", "adjective": "Irlanda", "person": "Irish"},
    {"country": "Israel", "adjective": "Israel", "person": "Israeli"},
    {"country": "Italy", "adjective": "Italia", "person": "Italian"},
]


async def seed_page_61():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 61)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=61,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 61 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 61 already has {len(existing_countries)} countries. Skipping...")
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
            print(f"Successfully added {len(country_data)} countries to Page 61")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_61())
