from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Countries import Country
from app.models.md_Pages import Page

country_data = [
    {"country": "Seychelles", "adjective": "Seychellois", "person": "A Seychellois"},
    {"country": "Sierra Leone", "adjective": "Sierra Leonian", "person": "A Sierra Leonian"},
    {"country": "Singapore", "adjective": "Singaporean", "person": "A Singaporean"},
    {"country": "Slovakia", "adjective": "Slovak", "person": "A Slovak"},
    {"country": "Slovenia", "adjective": "Slovene or Slovenian", "person": "A Slovene or a Slovenian"},
    {"country": "Solomon Islands", "adjective": "Solomon Islander", "person": "A Solomon Islander"},
    {"country": "Somalia", "adjective": "Somali", "person": "A Somali"},
    {"country": "South Africa", "adjective": "South African", "person": "A South African"},
    {"country": "South Korea", "adjective": "South Korean", "person": "A South Korean"},
    {"country": "Spain", "adjective": "Spanish", "person": "A Spaniard"},
    {"country": "Sri Lanka", "adjective": "Sri Lankan", "person": "A Sri Lankan"},
    {"country": "Sudan", "adjective": "Sudanese", "person": "A Sudanese"},
    {"country": "Suriname", "adjective": "Surinamese", "person": "A Surinamer or a Surinamese"},
    {"country": "Swaziland", "adjective": "Swazi", "person": "A Swazi"},
    {"country": "Sweden", "adjective": "Swedish", "person": "A Swede"},
    {"country": "Switzerland", "adjective": "Swiss", "person": "A Swiss"},
    {"country": "Syria", "adjective": "Syrian", "person": "A Syrian"},
    {"country": "Taiwan", "adjective": "Taiwanese", "person": "A Taiwanese"},
    {"country": "Tajikistan", "adjective": "Tajik or Tadjik", "person": "A Tajik or a Tadjik"},
    {"country": "Tanzania", "adjective": "Tanzanian", "person": "A Tanzanian"},
    {"country": "Thailand", "adjective": "Thai", "person": "A Thai"},
    {"country": "Togo", "adjective": "Togolese", "person": "A Togolese"},
    {"country": "Trinidad and Tobago", "adjective": "Trinidadian or Tobagonian", "person": "A Trinidadian or a Tobagonian"},
    {"country": "Tunisia", "adjective": "Tunisian", "person": "A Tunisian"},
    {"country": "Turkey", "adjective": "Turkish", "person": "A Turk"},
    {"country": "Turkmenistan", "adjective": "Turkmen or Turkoman", "person": "A Turkmen or a Turkoman"},
    {"country": "Tuvalu", "adjective": "Tuvaluan", "person": "A Tuvaluan"},
    {"country": "Uganda", "adjective": "Ugandan", "person": "A Ugandan"},
    {"country": "Ukraine", "adjective": "Ukrainian", "person": "A Ukrainian"},
    {"country": "United Arab Emirates", "adjective": "Emirati", "person": "An Emirati"},
    {"country": "United Kingdom (UK)", "adjective": "British", "person": "A Briton"},
    {"country": "United States of America (USA)", "adjective": "American", "person": "An American"},
    {"country": "Uruguay", "adjective": "Uruguayan", "person": "A Uruguayan"},
    {"country": "Uzbekistan", "adjective": "Uzbek", "person": "An Uzbek"},
    {"country": "Vanuatu", "adjective": "Ni-Vanuatu", "person": "A Ni-Vanuatu person"},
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
                    page_number=page.page_number,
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
