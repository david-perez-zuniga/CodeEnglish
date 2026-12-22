from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Guyana", "adjective": "Guyanese", "person": "A guyanese"},
    {"country": "Haiti", "adjective": "Haitian", "person": "A haitian"},
    {"country": "Holland (also netherlands)", "adjective": "Dutch", "person": "A dutchman, a dutchwoman"},
    {"country": "Honduras", "adjective": "Honduran", "person": "A honduran"},
    {"country": "Hungary", "adjective": "Hungarian", "person": "A hungarian"},
    {"country": "Iceland", "adjective": "Icelandic", "person": "An icelander"},
    {"country": "India", "adjective": "Indian", "person": "An indian"},
    {"country": "Indonesia", "adjective": "Indonesian", "person": "An indonesian"},
    {"country": "Iran", "adjective": "Iranian", "person": "An iranian"},
    {"country": "Iraq", "adjective": "Iraqi", "person": "An iraqi"},
    {"country": "Ireland, republic of", "adjective": "Irish", "person": "An irishman, an irish woman"},
    {"country": "Israel", "adjective": "Israeli", "person": "An israeli"},
    {"country": "Italy", "adjective": "Italian", "person": "An italian"},
    {"country": "Jamaica", "adjective": "Jamaican", "person": "A jamaican"},
    {"country": "Japan", "adjective": "Japanese", "person": "A japanese"},
    {"country": "Jordan", "adjective": "Jordanian", "person": "A jordanian"},
    {"country": "Kazakhstan", "adjective": "Kazakh", "person": "A kazakh"},
    {"country": "Kenya", "adjective": "Kenyan", "person": "A kenyan"},
    {"country": "Korea see north korea, south korea", "adjective": "-", "person": "-"},
    {"country": "Kuwait", "adjective": "Kuwaiti", "person": "A kuwaiti"},
    {"country": "Laos", "adjective": "Laotian", "person": "A laotian"},
    {"country": "Latvia", "adjective": "Latvian", "person": "A latvian"},
    {"country": "Lebanon", "adjective": "Lebanese", "person": "A lebanese"},
    {"country": "Liberia", "adjective": "Liberian", "person": "A liberian"},
    {"country": "Libya", "adjective": "Libyan", "person": "A libyan"},
    {"country": "Liechtenstein", "adjective": "-", "person": "A liechtensteiner"},
    {"country": "Lithuania", "adjective": "Lithuanian", "person": "A lithuanian"},
    {"country": "Luxembourg", "adjective": "-", "person": "A luxembourger"},
    {"country": "Macedonia", "adjective": "Macedonian", "person": "A macedonian"},
    {"country": "Madagascar", "adjective": "Malagasay or madagascan", "person": "A malagasay or a madagascan"},
    {"country": "Malawi", "adjective": "Malawian", "person": "A malawian"},
    {"country": "Malaysia", "adjective": "Malaysian", "person": "A malaysian"},
    {"country": "Maldives", "adjective": "Maldivian", "person": "A maldivian"},
    {"country": "Mali", "adjective": "Malian", "person": "A malian"},
    {"country": "Malta", "adjective": "Maltese", "person": "A maltese"},
    {"country": "Mauritania", "adjective": "Mauritanian", "person": "A mauritanian"},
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
