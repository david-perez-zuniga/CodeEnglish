from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Synonyms import Synonym

synonym_data = [
    {"word": "Novel", "synonym": "Original"},
    {"word": "Opposition", "synonym": "Resistance"},
    {"word": "Record", "synonym": "Register"},
    {"word": "Relate", "synonym": "Communicate"},
    {"word": "Suspect", "synonym": "Speculate"},
    {"word": "Unbiased", "synonym": "Objective"},
    {"word": "Varied", "synonym": "Diverse"},
    {"word": "Accentuate", "synonym": "Emphasize"},
    {"word": "Disguise", "synonym": "Conceal"},
    {"word": "Finance", "synonym": "Fund"},
    {"word": "Initiate", "synonym": "Launch"},
    {"word": "Innovative", "synonym": "Creative"},
    {"word": "Narrate", "synonym": "Relate"},
    {"word": "Nevertheless", "synonym": "Nonetheless"},
    {"word": "Occasionally", "synonym": "Sometimes"},
    {"word": "Omit", "synonym": "Neglect"},
    {"word": "Outlandish", "synonym": "Bizarre"},
    {"word": "Overcome", "synonym": "Conquer"},
    {"word": "Partially", "synonym": "Somewhat"},
    {"word": "Pass", "synonym": "Approve"},
    {"word": "Portray", "synonym": "Depict"},
    {"word": "Submit", "synonym": "Propose"},
    {"word": "Decline", "synonym": "Decrease"},
    {"word": "Gather", "synonym": "Collect"},
    {"word": "Motion", "synonym": "Movement"},
    {"word": "Partisan", "synonym": "Biased"},
    {"word": "Pattern", "synonym": "Habit"},

]


async def seed_page_50():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 50)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=50,
                    module_type="synonyms",
                    subtitle="Synonyms"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 50 already exists with ID: {page.id}")

            existing_stmt = select(Synonym).where(Synonym.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_synonyms = existing_result.scalars().all()

            if existing_synonyms:
                print(f"Page 50 already has {len(existing_synonyms)} synonyms. Skipping...")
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
            print(f"Successfully added {len(synonym_data)} synonyms to Page 50")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_50())
