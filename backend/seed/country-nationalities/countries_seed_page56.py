from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Afghanistan", "adjective": "Afghan", "person": "An afghan"},
    {"country": "Albania", "adjective": "Albanian", "person": "An albanian"},
    {"country": "Algeria", "adjective": "Algerian", "person": "An algerian"},
    {"country": "Andorra", "adjective": "Andorran", "person": "An andorran"},
    {"country": "Angola", "adjective": "Angolan", "person": "An angolan"},
    {"country": "Argentina", "adjective": "Argentinian", "person": "An argentinian"},
    {"country": "Armenia", "adjective": "Armenian", "person": "An armenian"},
    {"country": "Australia", "adjective": "Australian", "person": "An australian"},
    {"country": "Austria", "adjective": "Austrian", "person": "An austrian"},
    {"country": "Azerbaijan", "adjective": "Azerbaijani", "person": "An azerbaijani"},
    {"country": "Bahamas", "adjective": "Bahamian", "person": "A bahamian"},
    {"country": "Bahrain", "adjective": "Bahraini", "person": "A bahraini"},
    {"country": "Bangladesh", "adjective": "Bangladeshi", "person": "A bangladeshi"},
    {"country": "Barbados", "adjective": "Barbadian", "person": "A barbadian"},
    {"country": "Belarus", "adjective": "Belorussian or byelorussian", "person": "A belorussian or byelorussian"},
    {"country": "Belgium", "adjective": "Belgian", "person": "A belgian"},
    {"country": "Belize", "adjective": "Belizian", "person": "A belizian"},
    {"country": "Benin", "adjective": "Beninese", "person": "A beninese"},
    {"country": "Bhutan", "adjective": "Bhutanese", "person": "A buthanese"},
    {"country": "Bolivia", "adjective": "Bolivian", "person": "A bolivian"},
    {"country": "Bosnia - herzegovina", "adjective": "Bosnian", "person": "A bosnian"},
    {"country": "Botswana", "adjective": "Botswanan", "person": "A tswana"},
    {"country": "Brazil", "adjective": "Brazilian", "person": "A brazilian"},
    {"country": "Britain", "adjective": "British", "person": "A briton"},
    {"country": "Brunei", "adjective": "Bruneian", "person": "A bruneian"},
    {"country": "Bulgaria", "adjective": "Bulgarian", "person": "A bulgarian"},
    {"country": "Burkina burma (official name myanmar)", "adjective": "Burkinese", "person": "A burkinese"},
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
