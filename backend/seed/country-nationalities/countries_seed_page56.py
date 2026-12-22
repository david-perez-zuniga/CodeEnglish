from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Afghanistan", "adjective": "Afghan", "person": "An Afghan"},
    {"country": "Albania", "adjective": "Albanian", "person": "An Albanian"},
    {"country": "Algeria", "adjective": "Algerian", "person": "An Algerian"},
    {"country": "Andorra", "adjective": "Andorran", "person": "An Andorran"},
    {"country": "Angola", "adjective": "Angolan", "person": "An Angolan"},
    {"country": "Argentina", "adjective": "Argentinian", "person": "An Argentinian"},
    {"country": "Armenia", "adjective": "Armenian", "person": "An Armenian"},
    {"country": "Australia", "adjective": "Australian", "person": "An Australian"},
    {"country": "Austria", "adjective": "Austrian", "person": "An Austrian"},
    {"country": "Azerbaijan", "adjective": "Azerbaijani", "person": "An Azerbaijani"},
    {"country": "Bahamas", "adjective": "Bahamian", "person": "A Bahamian"},
    {"country": "Bahrain", "adjective": "Bahraini", "person": "A Bahraini"},
    {"country": "Bangladesh", "adjective": "Bangladeshi", "person": "A Bangladeshi"},
    {"country": "Barbados", "adjective": "Barbadian", "person": "A Barbadian"},
    {"country": "Belarus", "adjective": "Belarusian or Belorussian", "person": "A Belarusian or a Belorussian"},
    {"country": "Belgium", "adjective": "Belgian", "person": "A Belgian"},
    {"country": "Belize", "adjective": "Belizean", "person": "A Belizean"},
    {"country": "Benin", "adjective": "Beninese", "person": "A Beninese"},
    {"country": "Bhutan", "adjective": "Bhutanese", "person": "A Bhutanese person"},
    {"country": "Bolivia", "adjective": "Bolivian", "person": "A Bolivian"},
    {"country": "Bosnia - Herzegovina", "adjective": "Bosnian", "person": "A Bosnian"},
    {"country": "Botswana", "adjective": "Botswanan", "person": "A Tswana"},
    {"country": "Brazil", "adjective": "Brazilian", "person": "A Brazilian"},
    {"country": "Britain", "adjective": "British", "person": "A Briton"},
    {"country": "Brunei", "adjective": "Bruneian", "person": "A Bruneian"},
    {"country": "Bulgaria", "adjective": "Bulgarian", "person": "A Bulgarian"},
    {"country": "Burkina Faso", "adjective": "Burkinabe", "person": "A Burkinabe"},
]


async def seed_page_56():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 56)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=56,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 56 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 56 already has {len(existing_countries)} countries. Skipping...")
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
            print(f"Successfully added {len(country_data)} countries to Page 56")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_56())
