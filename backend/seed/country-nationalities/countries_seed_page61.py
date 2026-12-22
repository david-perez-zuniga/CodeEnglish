from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Vatican City", "adjective": "Vatican", "person": "A Vatican citizen"},
    {"country": "Venezuela", "adjective": "Venezuelan", "person": "A Venezuelan"},
    {"country": "Vietnam", "adjective": "Vietnamese", "person": "A Vietnamese"},
    {"country": "Wales", "adjective": "Welsh", "person": "A Welshman, a Welshwoman"},
    {"country": "Western Samoa", "adjective": "Western Samoan", "person": "A Western Samoan"},
    {"country": "Yemen", "adjective": "Yemeni", "person": "A Yemeni"},
    {"country": "Yugoslavia", "adjective": "Yugoslav", "person": "A Yugoslav"},
    {"country": "Zaire", "adjective": "Zaïrean", "person": "A Zaïrean"},
    {"country": "Zambia", "adjective": "Zambian", "person": "A Zambian"},
    {"country": "Zimbabwe", "adjective": "Zimbabwean", "person": "A Zimbabwean"},
    {"country": "Algeria", "adjective": "Algerian", "person": "An Algerian"},
    {"country": "Argentina", "adjective": "Argentinian", "person": "An Argentinian"},
    {"country": "Australia", "adjective": "Australian", "person": "An Australian"},
    {"country": "Austria", "adjective": "Austrian", "person": "An Austrian"},
    {"country": "Belgium", "adjective": "Belgian", "person": "A Belgian"},
    {"country": "Brazil", "adjective": "Brazilian", "person": "A Brazilian"},
    {"country": "Bulgaria", "adjective": "Bulgarian", "person": "A Bulgarian"},
    {"country": "Canada", "adjective": "Canadian", "person": "A Canadian"},
    {"country": "Chile", "adjective": "Chilean", "person": "A Chilean"},
    {"country": "China", "adjective": "Chinese", "person": "A Chinese"},
    {"country": "Denmark", "adjective": "Danish", "person": "A Dane"},
    {"country": "Egypt", "adjective": "Egyptian", "person": "An Egyptian"},
    {"country": "England", "adjective": "English", "person": "An Englishman, an Englishwoman"},
    {"country": "Finland", "adjective": "Finnish", "person": "A Finn"},
    {"country": "France", "adjective": "French", "person": "A Frenchman, a Frenchwoman"},
    {"country": "Germany", "adjective": "German", "person": "A German"},
    {"country": "Great Britain", "adjective": "British", "person": "A Briton"},
    {"country": "Greece", "adjective": "Greek", "person": "A Greek"},
    {"country": "Holland", "adjective": "Dutch", "person": "A Dutchman, a Dutchwoman"},
    {"country": "The Netherlands", "adjective": "Dutch", "person": "A Dutchman, a Dutchwoman, or a Netherlander"},
    {"country": "Hungary", "adjective": "Hungarian", "person": "A Hungarian"},
    {"country": "India", "adjective": "Indian", "person": "An Indian"},
    {"country": "Iran", "adjective": "Iranian", "person": "An Iranian"},
    {"country": "Iraq", "adjective": "Iraqi", "person": "An Iraqi"},
    {"country": "Ireland", "adjective": "Irish", "person": "An Irishman, an Irishwoman"},
    {"country": "Israel", "adjective": "Israeli", "person": "An Israeli"},
    {"country": "Italy", "adjective": "Italian", "person": "An Italian"},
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
                    page_number=page.page_number,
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
