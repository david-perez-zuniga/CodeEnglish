from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Synonyms import Synonym

synonym_data = [
    {"word": "Dominant", "synonym": "Major"},
    {"word": "Dormant", "synonym": "Inactive"},
    {"word": "Drab", "synonym": "Colorless"},
    {"word": "Dramatic", "synonym": "Emotional"},
    {"word": "Elaborate", "synonym": "Complex"},
    {"word": "Exceptional", "synonym": "Phenomenal"},
    {"word": "Hazardous", "synonym": "Dangerous"},
    {"word": "Minuscule", "synonym": "Tiny"},
    {"word": "Prime", "synonym": "Prepare"},
    {"word": "Rudimentary", "synonym": "Basic"},
    {"word": "Sensitive", "synonym": "Delicate"},
    {"word": "Superficial", "synonym": "Shallow"},
    {"word": "Terrifying", "synonym": "Frightening"},
    {"word": "Vigorous", "synonym": "Strong"},
    {"word": "Amenity", "synonym": "Convenience"},
    {"word": "Destroy", "synonym": "Ruin"},
    {"word": "Disperse", "synonym": "Circulate"},
    {"word": "Dwelling", "synonym": "House"},
    {"word": "Element", "synonym": "Component"},
    {"word": "Elementary", "synonym": "Primary"},
    {"word": "Eliminate", "synonym": "Delete"},
    {"word": "Emphasize", "synonym": "Highlight"},
    {"word": "Encircle", "synonym": "Surround"},
    {"word": "Erratic", "synonym": "Inconsistent"},
    {"word": "Exaggerate", "synonym": "Overstate"},
    {"word": "Mention", "synonym": "Remark"},
    {"word": "Pier", "synonym": "Dock"},
    {"word": "Prevalent", "synonym": "Commonplace"},
    {"word": "Release", "synonym": "Free"},
    {"word": "Benefit", "synonym": "Assist"},
    {"word": "Blind", "synonym": "Unaware"},
    {"word": "Broaden", "synonym": "Enlarge"},
    {"word": "Burgeon", "synonym": "Thrive"},
    {"word": "Conspicuously", "synonym": "Noticeably"},
    {"word": "Demand", "synonym": "Insist"},
    {"word": "Endorse", "synonym": "Support"},
    {"word": "Enormous", "synonym": "Tremendous"},
    {"word": "Entirely", "synonym": "Thoroughly"},
    {"word": "Erode", "synonym": "Deteriorate"},
    {"word": "Evaporate", "synonym": "Disappear"},
    {"word": "Recover", "synonym": "Retrieve"},
    {"word": "Reportedly", "synonym": "Rumored"},
    {"word": "Shift", "synonym": "Switch"},
    {"word": "Suffer", "synonym": "Endure"},
    {"word": "Dignitary", "synonym": "Notable"},
    {"word": "Crucial", "synonym": "Critical"},
    {"word": "Elude", "synonym": "Evade"},
    {"word": "Evident", "synonym": "Apparent"},
    {"word": "Exhaust", "synonym": "Deplete"},
    {"word": "Extensive", "synonym": "Comprehensive"},
    {"word": "Extremely", "synonym": "Highly"},
    {"word": "Face", "synonym": "Confront"},
    {"word": "Facet", "synonym": "Aspect"},
    {"word": "Hero", "synonym": "Idol"},
    {"word": "Inaccessible", "synonym": "Remote"},
    {"word": "Obviously", "synonym": "Evidently"},
    {"word": "Predictably", "synonym": "Expectedly"},
    {"word": "Solve", "synonym": "Resolve"},
    {"word": "Suitable", "synonym": "Appropriate"},
    {"word": "Ample", "synonym": "Sufficient"},
    {"word": "Arid", "synonym": "Dry"},
    {"word": "Avoid", "synonym": "Avert"},
    {"word": "Defy", "synonym": "Resist"},
    {"word": "Enact", "synonym": "Legislate"},
    {"word": "Even", "synonym": "Equitable"},
    {"word": "Feign", "synonym": "Simulate"},
    {"word": "Fertile", "synonym": "Rich"},
    {"word": "Freshly", "synonym": "Recently"},
    {"word": "Function", "synonym": "Role"},
    {"word": "Fundamental", "synonym": "Essential"},
    {"word": "Indiscriminate", "synonym": "Arbitrary"},
    {"word": "Selective", "synonym": "Discriminating"},

]


async def seed_page_48():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 48)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=48,
                    module_type="synonyms",
                    subtitle="Synonyms"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 48 already exists with ID: {page.id}")

            existing_stmt = select(Synonym).where(Synonym.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_synonyms = existing_result.scalars().all()

            if existing_synonyms:
                print(f"Page 48 already has {len(existing_synonyms)} synonyms. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in synonym_data:
                synonym = Synonym(
                    pages_id=page.id,
                    page_number=page.page_number,
                    word=item["word"],
                    synonym=item["synonym"]
                )
                session.add(synonym)

            await session.commit()
            print(f"Successfully added {len(synonym_data)} synonyms to Page 48")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_48())
