from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

# Las formas "present" y "present_participle" no vienen en la lista de verbos
# regulares, por eso quedan vacías.
verb_data = [
    {"base_form": "Accept", "meaning": "Aceptar", "present": "", "simple_past": "Accepted", "present_part": "", "past_part": "Accepted"},
    {"base_form": "Add", "meaning": "Agregar", "present": "", "simple_past": "Added", "present_part": "", "past_part": "Added"},
    {"base_form": "Admit", "meaning": "Admitir", "present": "", "simple_past": "Admitted", "present_part": "", "past_part": "Admitted"},
    {"base_form": "Agree", "meaning": "Acordar", "present": "", "simple_past": "Agreed", "present_part": "", "past_part": "Agreed"},
    {"base_form": "Allow", "meaning": "Permitir", "present": "", "simple_past": "Allowed", "present_part": "", "past_part": "Allowed"},
    {"base_form": "Answer", "meaning": "Contestar, responder", "present": "", "simple_past": "Answered", "present_part": "", "past_part": "Answered"},
    {"base_form": "Arrive", "meaning": "Llegar", "present": "", "simple_past": "Arrived", "present_part": "", "past_part": "Arrived"},
    {"base_form": "Ask", "meaning": "Preguntar", "present": "", "simple_past": "Asked", "present_part": "", "past_part": "Asked"},
    {"base_form": "Believe", "meaning": "Creer", "present": "", "simple_past": "Believed", "present_part": "", "past_part": "Believed"},
    {"base_form": "Belong", "meaning": "Pertenecer", "present": "", "simple_past": "Belonged", "present_part": "", "past_part": "Belonged"},
    {"base_form": "Brush", "meaning": "Cepillar", "present": "", "simple_past": "Brushed", "present_part": "", "past_part": "Brushed"},
    {"base_form": "Burn", "meaning": "Quemar", "present": "", "simple_past": "Burned", "present_part": "", "past_part": "Burned"},
    {"base_form": "Call", "meaning": "Llamar", "present": "", "simple_past": "Called", "present_part": "", "past_part": "Called"},
    {"base_form": "Cancel", "meaning": "Cancelar", "present": "", "simple_past": "Cancelled", "present_part": "", "past_part": "Cancelled"},
    {"base_form": "Change", "meaning": "Cambiar", "present": "", "simple_past": "Changed", "present_part": "", "past_part": "Changed"},
    {"base_form": "Clean", "meaning": "Limpiar", "present": "", "simple_past": "Cleaned", "present_part": "", "past_part": "Cleaned"},
    {"base_form": "Close", "meaning": "Cerrar", "present": "", "simple_past": "Closed", "present_part": "", "past_part": "Closed"},
    {"base_form": "Complain", "meaning": "Quejar", "present": "", "simple_past": "Complained", "present_part": "", "past_part": "Complained"},
    {"base_form": "Complete", "meaning": "Completar", "present": "", "simple_past": "Completed", "present_part": "", "past_part": "Completed"},
    {"base_form": "Cook", "meaning": "Cocinar", "present": "", "simple_past": "Cooked", "present_part": "", "past_part": "Cooked"},
    {"base_form": "Copy", "meaning": "Copiar", "present": "", "simple_past": "Copied", "present_part": "", "past_part": "Copied"},
    {"base_form": "Count", "meaning": "Contar", "present": "", "simple_past": "Counted", "present_part": "", "past_part": "Counted"},
    {"base_form": "Cry", "meaning": "Llorar", "present": "", "simple_past": "Cried", "present_part": "", "past_part": "Cried"},
    {"base_form": "Dance", "meaning": "Bailar", "present": "", "simple_past": "Danced", "present_part": "", "past_part": "Danced"},
    {"base_form": "Decide", "meaning": "Decidir", "present": "", "simple_past": "Decided", "present_part": "", "past_part": "Decided"},
    {"base_form": "Decorate", "meaning": "Decorar", "present": "", "simple_past": "Decorated", "present_part": "", "past_part": "Decorated"},
    {"base_form": "Destroy", "meaning": "Destruir", "present": "", "simple_past": "Destroyed", "present_part": "", "past_part": "Destroyed"},
    {"base_form": "Drop", "meaning": "Dejar caer", "present": "", "simple_past": "Dropped", "present_part": "", "past_part": "Dropped"},
    {"base_form": "Dry", "meaning": "Secar", "present": "", "simple_past": "Dried", "present_part": "", "past_part": "Dried"},
    {"base_form": "Enjoy", "meaning": "Disfrutar", "present": "", "simple_past": "Enjoyed", "present_part": "", "past_part": "Enjoyed"},
    {"base_form": "Escape", "meaning": "Escapar", "present": "", "simple_past": "Escaped", "present_part": "", "past_part": "Escaped"},
    {"base_form": "Explain", "meaning": "Explicar", "present": "", "simple_past": "Explained", "present_part": "", "past_part": "Explained"},

]


async def seed_page_32():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 32)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=32,
                    module_type="verbs",
                    subtitle="Regular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 32 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 32 already has {len(existing_verbs)} verbs. Skipping...")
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
            print(f"Successfully added {len(verb_data)} verbs to Page 32")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_32())
