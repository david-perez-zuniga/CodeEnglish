from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Synonyms import Synonym

synonym_data = [
    {"word": "Abroad", "synonym": "Overseas, internationally"},
    {"word": "Abrupt", "synonym": "Sudden"},
    {"word": "Acceptable", "synonym": "Permissible"},
    {"word": "Acclaim", "synonym": "Praise"},
    {"word": "Actually", "synonym": "Truly"},
    {"word": "Adverse", "synonym": "Unfavorable"},
    {"word": "Advice", "synonym": "Suggestion"},
    {"word": "Attractive", "synonym": "Appealing"},
    {"word": "Autonomous", "synonym": "Independent"},
    {"word": "Disapproval", "synonym": "Objection"},
    {"word": "Disruptive", "synonym": "Disturbing"},
    {"word": "Haphazardly", "synonym": "Arbitrarily, carelessly"},
    {"word": "Ideal", "synonym": "Perfect"},
    {"word": "Persistent", "synonym": "Constant"},
    {"word": "Wide", "synonym": "Broad"},
    {"word": "Advanced", "synonym": "Progressive"},
    {"word": "Advantage", "synonym": "Benefit"},
    {"word": "Advent", "synonym": "Arrival"},
    {"word": "Agile", "synonym": "Nimble"},
    {"word": "Albeit", "synonym": "Although"},
    {"word": "Allow", "synonym": "Permit"},
    {"word": "Appealing", "synonym": "Alluring"},
    {"word": "Celebrated", "synonym": "Renowned"},
    {"word": "Contemporary", "synonym": "Current"},
    {"word": "Distribute", "synonym": "Dispense"},
    {"word": "Encourage", "synonym": "Inspire"},
    {"word": "Energetic", "synonym": "Vigorous"},
    {"word": "Frail", "synonym": "Fragile"},
    {"word": "Refine", "synonym": "Perfect (verb)"},
    {"word": "Worthwhile", "synonym": "Rewarding"},
    {"word": "Alter", "synonym": "Modify"},
    {"word": "Analyze", "synonym": "Examine"},
    {"word": "Ancient", "synonym": "Old"},
    {"word": "Annoying", "synonym": "Bothersome"},
    {"word": "Anticipate", "synonym": "Predict"},
    {"word": "Conform", "synonym": "Adapt"},
    {"word": "Detect", "synonym": "Notice"},
    {"word": "Enrich", "synonym": "Enhance"},
    {"word": "Intensify", "synonym": "Heighten"},
    {"word": "Intolerable", "synonym": "Unbearable"},
    {"word": "Observe", "synonym": "Notice"},
    {"word": "Ongoing", "synonym": "Current"},
    {"word": "Propose", "synonym": "Suggest"},
    {"word": "Restore", "synonym": "Revitalize"},
    {"word": "Vital", "synonym": "Indispensable"},
    {"word": "Ambiguous", "synonym": "Vague"},
    {"word": "Apparent", "synonym": "Visible"},
    {"word": "Arbitrary", "synonym": "Haphazard"},
    {"word": "Assert", "synonym": "Declare"},
    {"word": "Astounding", "synonym": "Astonishing"},
    {"word": "Astute", "synonym": "Perceptive"},
    {"word": "Authorize", "synonym": "Empower"},
    {"word": "Deceptively", "synonym": "Misleadingly"},
    {"word": "Determined", "synonym": "Resolute"},
    {"word": "Elicit", "synonym": "Extract"},
    {"word": "Forbid", "synonym": "Ban"},
    {"word": "Petition", "synonym": "Appeal"},
    {"word": "Relinquish", "synonym": "Abdicate"},
    {"word": "Resilient", "synonym": "Tenacious"},
    {"word": "Tempt", "synonym": "Entice"},
    {"word": "Amaze", "synonym": "Astonish"},
    {"word": "Baffle", "synonym": "Puzzle"},
    {"word": "Bear", "synonym": "Yield"},
    {"word": "Block", "synonym": "Obstruct"},
    {"word": "Blur", "synonym": "Cloud"},
    {"word": "Brilliant", "synonym": "Radiant"},

]


async def seed_page_46():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 46)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=46,
                    module_type="synonyms",
                    subtitle="Synonyms"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 46 already exists with ID: {page.id}")

            existing_stmt = select(Synonym).where(Synonym.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_synonyms = existing_result.scalars().all()

            if existing_synonyms:
                print(f"Page 46 already has {len(existing_synonyms)} synonyms. Skipping...")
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
            print(f"Successfully added {len(synonym_data)} synonyms to Page 46")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_46())
