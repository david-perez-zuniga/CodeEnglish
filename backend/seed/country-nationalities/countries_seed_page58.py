from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Guyana", "adjective": "Guyanese", "person": "A Guyanese"},
    {"country": "Haiti", "adjective": "Haitian", "person": "A Haitian"},
    {"country": "Holland", "adjective": "Dutch", "person": "A Dutchman, a Dutchwoman"},
    {"country": "Honduras", "adjective": "Honduran", "person": "A Honduran"},
    {"country": "Hungary", "adjective": "Hungarian", "person": "A Hungarian"},
    {"country": "Iceland", "adjective": "Icelandic", "person": "An Icelander"},
    {"country": "India", "adjective": "Indian", "person": "An Indian"},
    {"country": "Indonesia", "adjective": "Indonesian", "person": "An Indonesian"},
    {"country": "Iran", "adjective": "Iranian", "person": "An Iranian"},
    {"country": "Iraq", "adjective": "Iraqi", "person": "An Iraqi"},
    {"country": "Ireland", "adjective": "Irish", "person": "An Irishman, an Irishwoman"},
    {"country": "Israel", "adjective": "Israeli", "person": "An Israeli"},
    {"country": "Italy", "adjective": "Italian", "person": "An Italian"},
    {"country": "Jamaica", "adjective": "Jamaican", "person": "A Jamaican"},
    {"country": "Japan", "adjective": "Japanese", "person": "A Japanese person"},
    {"country": "Jordan", "adjective": "Jordanian", "person": "A Jordanian"},
    {"country": "Kazakhstan", "adjective": "Kazakh", "person": "A Kazakh"},
    {"country": "Kenya", "adjective": "Kenyan", "person": "A Kenyan"},
    {"country": "Korea", "adjective": "Korean", "person": "A Korean"},
    {"country": "Kuwait", "adjective": "Kuwaiti", "person": "A Kuwaiti"},
    {"country": "Laos", "adjective": "Laotian", "person": "A Laotian"},
    {"country": "Latvia", "adjective": "Latvian", "person": "A Latvian"},
    {"country": "Lebanon", "adjective": "Lebanese", "person": "A Lebanese"},
    {"country": "Liberia", "adjective": "Liberian", "person": "A Liberian"},
    {"country": "Libya", "adjective": "Libyan", "person": "A Libyan"},
    {"country": "Liechtenstein", "adjective": "Liechtensteiner", "person": "A Liechtensteiner"},
    {"country": "Lithuania", "adjective": "Lithuanian", "person": "A Lithuanian"},
    {"country": "Luxembourg", "adjective": "Luxembourgish", "person": "A Luxembourger"},
    {"country": "Macedonia", "adjective": "Macedonian", "person": "A Macedonian"},
    {"country": "Madagascar", "adjective": "Malagasy or Madagascan", "person": "A Malagasy or a Madagascan"},
    {"country": "Malawi", "adjective": "Malawian", "person": "A Malawian"},
    {"country": "Malaysia", "adjective": "Malaysian", "person": "A Malaysian"},
    {"country": "Maldives", "adjective": "Maldivian", "person": "A Maldivian"},
    {"country": "Mali", "adjective": "Malian", "person": "A Malian"},
    {"country": "Malta", "adjective": "Maltese", "person": "A Maltese"},
    {"country": "Mauritania", "adjective": "Mauritanian", "person": "A Mauritanian"},
]


async def seed_page_58():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 58)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=58,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 58 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 58 already has {len(existing_countries)} countries. Skipping...")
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
            print(f"Successfully added {len(country_data)} countries to Page 58")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_58())
