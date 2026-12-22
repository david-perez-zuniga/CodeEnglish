from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Synonyms import Synonym

synonym_data = [
    {"word": "Caution", "synonym": "Warn"},
    {"word": "Challenge", "synonym": "Dare"},
    {"word": "Delicate", "synonym": "Fragile"},
    {"word": "Enhance", "synonym": "Strengthen"},
    {"word": "Intrigue", "synonym": "Fascinate"},
    {"word": "Persuade", "synonym": "Convince"},
    {"word": "Replace", "synonym": "Substitute"},
    {"word": "Shed", "synonym": "Discard"},
    {"word": "Unique", "synonym": "Rare"},
    {"word": "Chiefly", "synonym": "Mostly"},
    {"word": "Coarse", "synonym": "Rough"},
    {"word": "Commonplace", "synonym": "Frequent"},
    {"word": "Comparatively", "synonym": "Relatively"},
    {"word": "Complex", "synonym": "Complicated"},
    {"word": "Conventional", "synonym": "Traditional"},
    {"word": "Curious", "synonym": "Peculiar"},
    {"word": "Exceedingly", "synonym": "Extremely"},
    {"word": "Exclusively", "synonym": "Restrictively"},
    {"word": "Immense", "synonym": "Massive"},
    {"word": "Indeed", "synonym": "Truly"},
    {"word": "Rigid", "synonym": "Stiff"},
    {"word": "Routinely", "synonym": "Ordinarily"},
    {"word": "Sufficiently", "synonym": "Adequately"},
    {"word": "Visibly", "synonym": "Noticeably"},
    {"word": "Appropriate", "synonym": "Proper"},
    {"word": "Clarify", "synonym": "Explain"},
    {"word": "Conceal", "synonym": "Hide"},
    {"word": "Confirm", "synonym": "Prove"},
    {"word": "Constantly", "synonym": "Continually"},
    {"word": "Convenient", "synonym": "Practical"},
    {"word": "Core", "synonym": "Chief"},
    {"word": "Critical", "synonym": "Dangerous"},
    {"word": "Distort", "synonym": "Deform"},
    {"word": "Diverse", "synonym": "Different"},
    {"word": "Prosperous", "synonym": "Thriving"},
    {"word": "Purposefully", "synonym": "Deliberately"},
    {"word": "Reveal", "synonym": "Disclose"},
    {"word": "Scarcely", "synonym": "Hardly"},
    {"word": "Theoretically", "synonym": "Hypothetically"},
    {"word": "Accelerate", "synonym": "Hasten"},
    {"word": "Crack", "synonym": "Fracture"},
    {"word": "Create", "synonym": "Produce"},
    {"word": "Creep", "synonym": "Crawl"},
    {"word": "Crush", "synonym": "Grind"},
    {"word": "Cultivate", "synonym": "Grow"},
    {"word": "Dictate", "synonym": "Impose"},
    {"word": "Distinguish", "synonym": "Discriminate"},
    {"word": "Flaw", "synonym": "Defect"},
    {"word": "Harvest", "synonym": "Gather"},
    {"word": "Mirror", "synonym": "Reflect"},
    {"word": "Obtain", "synonym": "Gain"},
    {"word": "Particle", "synonym": "Fragment"},
    {"word": "Settle", "synonym": "Colonize"},
    {"word": "Transport", "synonym": "Carry"},
    {"word": "Accurate", "synonym": "Precise"},
    {"word": "Classify", "synonym": "Arrange"},
    {"word": "Currency", "synonym": "Money"},
    {"word": "Deep", "synonym": "Thorough"},
    {"word": "Dense", "synonym": "Thick"},
    {"word": "Depend on", "synonym": "Trust"},
    {"word": "Dim", "synonym": "Faint"},
    {"word": "Display", "synonym": "Exhibit"},
    {"word": "Exports", "synonym": "Foreign sales"},
    {"word": "Gigantic", "synonym": "Enormous"},
    {"word": "Impressive", "synonym": "Imposing"},
    {"word": "Lasting", "synonym": "Enduring"},
    {"word": "Treasury", "synonym": "Bank"},
    {"word": "Uniform", "synonym": "Consistent"},
    {"word": "Vibrant", "synonym": "Brilliant"},
    {"word": "Distinct", "synonym": "Definite"},

]


async def seed_page_47():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 47)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=47,
                    module_type="synonyms",
                    subtitle="Synonyms"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 47 already exists with ID: {page.id}")

            existing_stmt = select(Synonym).where(Synonym.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_synonyms = existing_result.scalars().all()

            if existing_synonyms:
                print(f"Page 47 already has {len(existing_synonyms)} synonyms. Skipping...")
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
            print(f"Successfully added {len(synonym_data)} synonyms to Page 47")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_47())
