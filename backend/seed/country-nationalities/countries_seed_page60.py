from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Seychelles, the", "adjective": "Seychellois", "person": "A seychellois"},
    {"country": "Sierra leone", "adjective": "Sierra leonian", "person": "A sierra leonian"},
    {"country": "Singapore", "adjective": "Singaporean", "person": "A singaporean"},
    {"country": "Slovakia", "adjective": "Slovak", "person": "A slovak"},
    {"country": "Slovenia", "adjective": "Slovene or slovenian", "person": "A slovene or slovenian"},
    {"country": "Solomon islands", "adjective": "-", "person": "A solomon islander"},
    {"country": "Somalia", "adjective": "Somali", "person": "A somali"},
    {"country": "South africa", "adjective": "South african", "person": "A south african"},
    {"country": "South korea", "adjective": "South korean", "person": "A south korean"},
    {"country": "Spain", "adjective": "Spanish", "person": "A spaniard"},
    {"country": "Sri lanka", "adjective": "Sri lankan", "person": "A sri lankan"},
    {"country": "Sudan", "adjective": "Sudanese", "person": "A sudanese"},
    {"country": "Suriname", "adjective": "Surinamese", "person": "A surinamer or a surinamese"},
    {"country": "Swaziland", "adjective": "Swazi", "person": "A swazi"},
    {"country": "Sweden", "adjective": "Swedish", "person": "A swede"},
    {"country": "Switzerland", "adjective": "Swiss", "person": "A swiss"},
    {"country": "Syria", "adjective": "Syrian", "person": "A syrian"},
    {"country": "Taiwan", "adjective": "Taiwanese", "person": "A taiwanese"},
    {"country": "Tajikistan", "adjective": "Tajik or tadjik", "person": "A tajik or tadjik"},
    {"country": "Tanzania", "adjective": "Tanzanian", "person": "A tanzanian"},
    {"country": "Thailand", "adjective": "Thai", "person": "A thai"},
    {"country": "Togo", "adjective": "Togolese", "person": "A togolese"},
    {"country": "Trinidad and tobago", "adjective": "Trinidadian tobagan / tobagonian", "person": "A trinidadian tobagan / tobagonian"},
    {"country": "Tunisia", "adjective": "Tunisian", "person": "A tunisian"},
    {"country": "Turkey", "adjective": "Turkish", "person": "A turk"},
    {"country": "Turkmenistan", "adjective": "Turkmen or turkoman", "person": "A turkmen or turkoman"},
    {"country": "Tuvali", "adjective": "Tuvaluan", "person": "A tuvaluan"},
    {"country": "Uganda", "adjective": "Ugandan", "person": "A ugandan"},
    {"country": "Ukraine", "adjective": "Ukrainian", "person": "A ukrainian"},
    {"country": "United arab emirates (uae)", "adjective": "-", "person": "-"},
    {"country": "United kingdom (uk)", "adjective": "British", "person": "A briton"},
    {"country": "United states of american (usa)", "adjective": "-", "person": "A citizen of the usa"},
    {"country": "Uruguay", "adjective": "Uruguayan", "person": "A uruguayan"},
    {"country": "Uzbekistan", "adjective": "Uzbek", "person": "An uzbek"},
    {"country": "Vanuata", "adjective": "Vanuatuan", "person": "A vanuatuan"},
]


async def seed_page_60():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 60)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=60,
                    module_type="countries",
                    subtitle="Countries & Nationalities"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 60 already exists with ID: {page.id}")

            existing_stmt = select(Country).where(Country.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_countries = existing_result.scalars().all()

            if existing_countries:
                print(f"Page 60 already has {len(existing_countries)} countries. Skipping...")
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
            print(f"Successfully added {len(country_data)} countries to Page 60")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_60())
