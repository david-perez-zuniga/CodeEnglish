from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

# Las formas "present" y "present_participle" no vienen en la lista de verbos
# regulares, por eso quedan vacías.
verb_data = [
    {"base_form": "Fill", "meaning": "Llenar", "present": "", "simple_past": "Filled", "present_part": "", "past_part": "Filled"},
    {"base_form": "Finish", "meaning": "Terminar", "present": "", "simple_past": "Finished", "present_part": "", "past_part": "Finished"},
    {"base_form": "Fix", "meaning": "Arreglar / reparar", "present": "", "simple_past": "Fixed", "present_part": "", "past_part": "Fixed"},
    {"base_form": "Follow", "meaning": "Seguir", "present": "", "simple_past": "Followed", "present_part": "", "past_part": "Followed"},
    {"base_form": "Guess", "meaning": "Adivinar", "present": "", "simple_past": "Guessed", "present_part": "", "past_part": "Guessed"},
    {"base_form": "Happen", "meaning": "Suceder", "present": "", "simple_past": "Happened", "present_part": "", "past_part": "Happened"},
    {"base_form": "Hate", "meaning": "Odiar", "present": "", "simple_past": "Hated", "present_part": "", "past_part": "Hated"},
    {"base_form": "Help", "meaning": "Ayudar", "present": "", "simple_past": "Helped", "present_part": "", "past_part": "Helped"},
    {"base_form": "Imagine", "meaning": "Imaginar", "present": "", "simple_past": "Imagined", "present_part": "", "past_part": "Imagined"},
    {"base_form": "Improve", "meaning": "Mejorar", "present": "", "simple_past": "Improved", "present_part": "", "past_part": "Improved"},
    {"base_form": "Increase", "meaning": "Incrementar", "present": "", "simple_past": "Increased", "present_part": "", "past_part": "Increased"},
    {"base_form": "Invent", "meaning": "Inventar", "present": "", "simple_past": "Invented", "present_part": "", "past_part": "Invented"},
    {"base_form": "Invite", "meaning": "Invitar", "present": "", "simple_past": "Invited", "present_part": "", "past_part": "Invited"},
    {"base_form": "Join", "meaning": "Unir", "present": "", "simple_past": "Joined", "present_part": "", "past_part": "Joined"},
    {"base_form": "Jump", "meaning": "Saltar", "present": "", "simple_past": "Jumped", "present_part": "", "past_part": "Jumped"},
    {"base_form": "Kill", "meaning": "Matar / asesinar", "present": "", "simple_past": "Killed", "present_part": "", "past_part": "Killed"},
    {"base_form": "Kiss", "meaning": "Besar", "present": "", "simple_past": "Kissed", "present_part": "", "past_part": "Kissed"},
    {"base_form": "Laugh", "meaning": "Reir", "present": "", "simple_past": "Laughed", "present_part": "", "past_part": "Laughed"},
    {"base_form": "Learn", "meaning": "Aprender", "present": "", "simple_past": "Learned", "present_part": "", "past_part": "Learned"},
    {"base_form": "Like", "meaning": "Gustar", "present": "", "simple_past": "Liked", "present_part": "", "past_part": "Liked"},
    {"base_form": "Listen", "meaning": "Escuchar", "present": "", "simple_past": "Listened", "present_part": "", "past_part": "Listened"},
    {"base_form": "Live", "meaning": "Vivir", "present": "", "simple_past": "Lived", "present_part": "", "past_part": "Lived"},
    {"base_form": "Look", "meaning": "Mirar", "present": "", "simple_past": "Looked", "present_part": "", "past_part": "Looked"},
    {"base_form": "Love", "meaning": "Amar", "present": "", "simple_past": "Loved", "present_part": "", "past_part": "Loved"},
    {"base_form": "Measure", "meaning": "Medir", "present": "", "simple_past": "Measured", "present_part": "", "past_part": "Measured"},
    {"base_form": "Mention", "meaning": "Mencionar", "present": "", "simple_past": "Mentioned", "present_part": "", "past_part": "Mentioned"},
    {"base_form": "Need", "meaning": "Necesitar", "present": "", "simple_past": "Needed", "present_part": "", "past_part": "Needed"},
    {"base_form": "Notice", "meaning": "Notar", "present": "", "simple_past": "Noticed", "present_part": "", "past_part": "Noticed"},
    {"base_form": "Offer", "meaning": "Ofrecer", "present": "", "simple_past": "Offered", "present_part": "", "past_part": "Offered"},
    {"base_form": "Open", "meaning": "Abrir", "present": "", "simple_past": "Opened", "present_part": "", "past_part": "Opened"},
    {"base_form": "Order", "meaning": "Ordenar", "present": "", "simple_past": "Ordered", "present_part": "", "past_part": "Ordered"},
    {"base_form": "Organize", "meaning": "Organizar", "present": "", "simple_past": "Organized", "present_part": "", "past_part": "Organized"},
    {"base_form": "Paint", "meaning": "Pintar", "present": "", "simple_past": "Painted", "present_part": "", "past_part": "Painted"},
    {"base_form": "Place", "meaning": "Colocar", "present": "", "simple_past": "Placed", "present_part": "", "past_part": "Placed"},

]


async def seed_page_33():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 33)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=33,
                    module_type="verbs",
                    subtitle="Regular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 33 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 33 already has {len(existing_verbs)} verbs. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in verb_data:
                verb = Verb(
                    pages_id=page.id,
                    page_number=page.page_number,
                    base_form=item["base_form"],
                    meaning=item["meaning"],
                    present=item["present"],
                    simple_past=item["simple_past"],
                    present_part=item["present_part"],
                    past_part=item["past_part"]
                )
                session.add(verb)

            await session.commit()
            print(f"Successfully added {len(verb_data)} verbs to Page 33")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_33())
