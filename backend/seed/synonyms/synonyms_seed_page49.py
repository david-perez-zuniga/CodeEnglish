from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Synonyms import Synonym

synonym_data = [
    {"word": "Spacious", "synonym": "Expansive"},
    {"word": "Withstand", "synonym": "Survive"},
    {"word": "Durable", "synonym": "Sturdy"},
    {"word": "Favor", "synonym": "Support"},
    {"word": "Gain", "synonym": "Attain"},
    {"word": "Generate", "synonym": "Create"},
    {"word": "Halt", "synonym": "Stop"},
    {"word": "Handle", "synonym": "Manage"},
    {"word": "Harbor", "synonym": "Shelter"},
    {"word": "Harmful", "synonym": "Unhealthy"},
    {"word": "Insignificant", "synonym": "Meaningless"},
    {"word": "Mysterious", "synonym": "Baffling"},
    {"word": "Perilous", "synonym": "Dangerous"},
    {"word": "Postpone", "synonym": "Delay"},
    {"word": "Promote", "synonym": "Boost"},
    {"word": "Reject", "synonym": "Refuse"},
    {"word": "Substantial", "synonym": "Significant"},
    {"word": "Conscientious", "synonym": "Meticulous"},
    {"word": "Convey", "synonym": "Communicate"},
    {"word": "Encompass", "synonym": "Include"},
    {"word": "Expansion", "synonym": "Growth"},
    {"word": "Heighten", "synonym": "Intensify"},
    {"word": "Highlight", "synonym": "Emphasize"},
    {"word": "Inadvertently", "synonym": "Carelessly"},
    {"word": "Inevitable", "synonym": "Unavoidable"},
    {"word": "Infancy", "synonym": "Beginning"},
    {"word": "Miraculously", "synonym": "Astonishingly"},
    {"word": "Retrieve", "synonym": "Recover"},
    {"word": "Systematically", "synonym": "Methodically"},
    {"word": "Unlikely", "synonym": "Doubtful"},
    {"word": "Unwarranted", "synonym": "Unjustified"},
    {"word": "Zenith", "synonym": "Apex"},
    {"word": "Agitate", "synonym": "Disturb"},
    {"word": "Confidential", "synonym": "Secret"},
    {"word": "Delighted", "synonym": "Elated"},
    {"word": "Discreetly", "synonym": "Cautiously"},
    {"word": "Documented", "synonym": "Proven"},
    {"word": "Gradually", "synonym": "Steadily"},
    {"word": "Influence", "synonym": "Affect"},
    {"word": "Inordinate", "synonym": "Excessive"},
    {"word": "Instantly", "synonym": "Immediately"},
    {"word": "Intentionally", "synonym": "Deliberately"},
    {"word": "Intrinsic", "synonym": "Inherent"},
    {"word": "Inundate", "synonym": "Overwhelm"},
    {"word": "Involve", "synonym": "Include"},
    {"word": "Nominal", "synonym": "Moderate"},
    {"word": "Presumably", "synonym": "Supposedly"},
    {"word": "Absurd", "synonym": "Ridiculous"},
    {"word": "Abuse", "synonym": "Misuse"},
    {"word": "Allocation", "synonym": "Distribution"},
    {"word": "Balanced", "synonym": "Equalized"},
    {"word": "Conservation", "synonym": "Preservation"},
    {"word": "Fallacious", "synonym": "Incorrect"},
    {"word": "Feasible", "synonym": "Possible"},
    {"word": "Lack", "synonym": "Shortage"},
    {"word": "Limber", "synonym": "Flexible"},
    {"word": "Means", "synonym": "Methods"},
    {"word": "Narrow", "synonym": "Thin"},
    {"word": "Preconception", "synonym": "Bias"},
    {"word": "Robust", "synonym": "Energetic"},
    {"word": "Steady", "synonym": "Constant"},
    {"word": "Swift", "synonym": "Fast"},
    {"word": "Antiquated", "synonym": "Old-fashioned"},
    {"word": "Coherent", "synonym": "Logical"},
    {"word": "Develop", "synonym": "Evolve"},
    {"word": "Fabricate", "synonym": "Invent"},
    {"word": "Investigation", "synonym": "Probe"},
    {"word": "Normally", "synonym": "Typically"},
    {"word": "Notice", "synonym": "Observe"},
    {"word": "Notion", "synonym": "Concept"},

]


async def seed_page_49():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 49)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=49,
                    module_type="synonyms",
                    subtitle="Synonyms"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 49 already exists with ID: {page.id}")

            existing_stmt = select(Synonym).where(Synonym.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_synonyms = existing_result.scalars().all()

            if existing_synonyms:
                print(f"Page 49 already has {len(existing_synonyms)} synonyms. Skipping...")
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
            print(f"Successfully added {len(synonym_data)} synonyms to Page 49")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_49())
