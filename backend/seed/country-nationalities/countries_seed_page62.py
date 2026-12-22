from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Japan", "adjective": "Japón", "person": "Japanese"},
    {"country": "Mexico", "adjective": "México", "person": "Mexican"},
    {"country": "Morocco", "adjective": "Marruecos", "person": "Moroccan"},
    {"country": "New zealand", "adjective": "Nueva zelanda", "person": "New zealander"},
    {"country": "Northern ireland", "adjective": "Irlanda del norte", "person": "Northern irish"},
    {"country": "Norway", "adjective": "Noruega", "person": "Norwegian"},
    {"country": "Pakistan", "adjective": "Pakistán", "person": "Pakistani"},
    {"country": "Peru", "adjective": "Perú", "person": "Peruvian"},
    {"country": "Poland", "adjective": "Polonia", "person": "Polish"},
    {"country": "Portugal", "adjective": "Portugal", "person": "Portuguese"},
    {"country": "Romania", "adjective": "Rumania", "person": "Romanian"},
    {"country": "Russia", "adjective": "Rusia", "person": "Russian"},
    {"country": "Saudi arabia", "adjective": "Arabia saudí", "person": "Saudi / saudi arabian"},
    {"country": "Scotland", "adjective": "Escocia", "person": "Scottish"},
    {"country": "South africa", "adjective": "Sudáfrica", "person": "South african"},
    {"country": "Spain", "adjective": "España", "person": "Spanish"},
    {"country": "Sweden", "adjective": "Suecia", "person": "Swedish"},
    {"country": "Switzerland", "adjective": "Suiza", "person": "Swiss"},
    {"country": "Turkey", "adjective": "Turquía", "person": "Turkish"},
    {"country": "United kingdom", "adjective": "Reino unido", "person": "British"},
    {"country": "United states", "adjective": "Estados unidos", "person": "American"},
]


async def seed_page_62():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 62)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=62,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 62 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 62 already has {len(existing_countries)} countries. Skipping...")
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
            print(f"Successfully added {len(country_data)} countries to Page 62")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_62())
