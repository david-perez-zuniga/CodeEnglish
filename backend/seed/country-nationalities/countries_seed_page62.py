from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Japan", "adjective": "Japanese", "person": "A Japanese person"},
    {"country": "Mexico", "adjective": "Mexican", "person": "A Mexican"},
    {"country": "Morocco", "adjective": "Moroccan", "person": "A Moroccan"},
    {"country": "New Zealand", "adjective": "New Zealand", "person": "A New Zealander"},
    {"country": "Northern Ireland", "adjective": "Northern Irish", "person": "A Northern Irish person"},
    {"country": "Norway", "adjective": "Norwegian", "person": "A Norwegian"},
    {"country": "Pakistan", "adjective": "Pakistani", "person": "A Pakistani"},
    {"country": "Peru", "adjective": "Peruvian", "person": "A Peruvian"},
    {"country": "Poland", "adjective": "Polish", "person": "A Pole"},
    {"country": "Portugal", "adjective": "Portuguese", "person": "A Portuguese person"},
    {"country": "Romania", "adjective": "Romanian", "person": "A Romanian"},
    {"country": "Russia", "adjective": "Russian", "person": "A Russian"},
    {"country": "Saudi Arabia", "adjective": "Saudi", "person": "A Saudi / a Saudi Arabian"},
    {"country": "Scotland", "adjective": "Scottish", "person": "A Scot"},
    {"country": "South Africa", "adjective": "South African", "person": "A South African"},
    {"country": "Spain", "adjective": "Spanish", "person": "A Spaniard"},
    {"country": "Sweden", "adjective": "Swedish", "person": "A Swede"},
    {"country": "Switzerland", "adjective": "Swiss", "person": "A Swiss"},
    {"country": "Turkey", "adjective": "Turkish", "person": "A Turk"},
    {"country": "United Kingdom", "adjective": "British", "person": "A Briton"},
    {"country": "United States", "adjective": "American", "person": "An American"},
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
                    page_number=page.page_number,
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
