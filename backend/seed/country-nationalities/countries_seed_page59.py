from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Mauritius", "adjective": "Mauritian", "person": "A mauritian"},
    {"country": "Mexico", "adjective": "Mexican", "person": "A mexican"},
    {"country": "Moldova", "adjective": "Moldovan", "person": "A moldovan"},
    {"country": "Monaco", "adjective": "Monégasque or monacan", "person": "A monégasque or monacan"},
    {"country": "Mongolia", "adjective": "Mongolian", "person": "A mongolian"},
    {"country": "Montenegro", "adjective": "Montenegrin", "person": "A montenegrin"},
    {"country": "Morocco", "adjective": "Moroccan", "person": "A moroccan"},
    {"country": "Mozambique", "adjective": "Mozambican", "person": "A mozambican"},
    {"country": "Myanmar see burma", "adjective": "-", "person": "-"},
    {"country": "Namibia", "adjective": "Namibian", "person": "A namibian"},
    {"country": "Nepal", "adjective": "Nepalese", "person": "A nepalese"},
    {"country": "Netherlands, the (see holland)", "adjective": "Dutch", "person": "A dutchman, a dutchwoman, ora netherlander"},
    {"country": "New zealand", "adjective": "New zealand", "person": "A new zealander"},
    {"country": "Nicaragua", "adjective": "Nicaraguan", "person": "A nicaraguan"},
    {"country": "Niger", "adjective": "Nigerien", "person": "A nigerien"},
    {"country": "Nigeria", "adjective": "Nigerian", "person": "A nigerian"},
    {"country": "North korea", "adjective": "North korean", "person": "A north korean"},
    {"country": "Norway", "adjective": "Norwegian", "person": "A norwegian"},
    {"country": "Oman", "adjective": "Omani", "person": "An omani"},
    {"country": "Pakistan", "adjective": "Pakistani", "person": "A pakistani"},
    {"country": "Panama", "adjective": "Panamanian", "person": "A panamanian"},
    {"country": "Papua new guinea", "adjective": "Papua new guinean or guinean", "person": "A papua new guinean or guinean"},
    {"country": "Paraguay", "adjective": "Paraguayan", "person": "A paraguayan"},
    {"country": "Peru", "adjective": "Peruvian", "person": "A peruvian"},
    {"country": "The philippines", "adjective": "Philippine", "person": "A filipino"},
    {"country": "Poland", "adjective": "Polish", "person": "A pole"},
    {"country": "Portugal", "adjective": "Portuguese", "person": "A portuguese"},
    {"country": "Qatar", "adjective": "Qatari", "person": "A qatari"},
    {"country": "Romania", "adjective": "Romanian", "person": "A romanian"},
    {"country": "Russia", "adjective": "Russian", "person": "A russian"},
    {"country": "Rwanda", "adjective": "Rwandan", "person": "A rwandan"},
    {"country": "Saudi arabia", "adjective": "Saudi arabian or saudi", "person": "A saudi arabian or saudi"},
    {"country": "Scotland", "adjective": "Scottish", "person": "A scot"},
    {"country": "Senegal", "adjective": "Senegalese", "person": "A senegalese"},
    {"country": "Serbia", "adjective": "Serb or serbian", "person": "A serb or serbian"},
]


async def seed_page_59():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 59)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=59,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 59 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 59 already has {len(existing_countries)} countries. Skipping...")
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
            print(f"Successfully added {len(country_data)} countries to Page 59")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_59())
