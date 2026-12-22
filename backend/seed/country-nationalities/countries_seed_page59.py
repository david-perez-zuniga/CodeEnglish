from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Mauritius", "adjective": "Mauritian", "person": "A Mauritian"},
    {"country": "Mexico", "adjective": "Mexican", "person": "A Mexican"},
    {"country": "Moldova", "adjective": "Moldovan", "person": "A Moldovan"},
    {"country": "Monaco", "adjective": "Monégasque or Monacan", "person": "A Monégasque or a Monacan"},
    {"country": "Mongolia", "adjective": "Mongolian", "person": "A Mongolian"},
    {"country": "Montenegro", "adjective": "Montenegrin", "person": "A Montenegrin"},
    {"country": "Morocco", "adjective": "Moroccan", "person": "A Moroccan"},
    {"country": "Mozambique", "adjective": "Mozambican", "person": "A Mozambican"},
    {"country": "Myanmar", "adjective": "Burmese", "person": "A Burmese"},
    {"country": "Namibia", "adjective": "Namibian", "person": "A Namibian"},
    {"country": "Nepal", "adjective": "Nepalese", "person": "A Nepalese"},
    {"country": "The Netherlands", "adjective": "Dutch", "person": "A Dutchman, a Dutchwoman, or a Netherlander"},
    {"country": "New Zealand", "adjective": "New Zealand", "person": "A New Zealander"},
    {"country": "Nicaragua", "adjective": "Nicaraguan", "person": "A Nicaraguan"},
    {"country": "Niger", "adjective": "Nigerien", "person": "A Nigerien"},
    {"country": "Nigeria", "adjective": "Nigerian", "person": "A Nigerian"},
    {"country": "North Korea", "adjective": "North Korean", "person": "A North Korean"},
    {"country": "Norway", "adjective": "Norwegian", "person": "A Norwegian"},
    {"country": "Oman", "adjective": "Omani", "person": "An Omani"},
    {"country": "Pakistan", "adjective": "Pakistani", "person": "A Pakistani"},
    {"country": "Panama", "adjective": "Panamanian", "person": "A Panamanian"},
    {"country": "Papua New Guinea", "adjective": "Papua New Guinean or Guinean", "person": "A Papua New Guinean or a Guinean"},
    {"country": "Paraguay", "adjective": "Paraguayan", "person": "A Paraguayan"},
    {"country": "Peru", "adjective": "Peruvian", "person": "A Peruvian"},
    {"country": "The Philippines", "adjective": "Philippine", "person": "A Filipino"},
    {"country": "Poland", "adjective": "Polish", "person": "A Pole"},
    {"country": "Portugal", "adjective": "Portuguese", "person": "A Portuguese person"},
    {"country": "Qatar", "adjective": "Qatari", "person": "A Qatari"},
    {"country": "Romania", "adjective": "Romanian", "person": "A Romanian"},
    {"country": "Russia", "adjective": "Russian", "person": "A Russian"},
    {"country": "Rwanda", "adjective": "Rwandan", "person": "A Rwandan"},
    {"country": "Saudi Arabia", "adjective": "Saudi", "person": "A Saudi / a Saudi Arabian"},
    {"country": "Scotland", "adjective": "Scottish", "person": "A Scot"},
    {"country": "Senegal", "adjective": "Senegalese", "person": "A Senegalese"},
    {"country": "Serbia", "adjective": "Serb or Serbian", "person": "A Serb or a Serbian"},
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
                    page_number=page.page_number,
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
