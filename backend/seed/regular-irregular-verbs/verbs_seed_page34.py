from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

# Las formas "present" y "present_participle" no vienen en la lista de verbos
# regulares, por eso quedan vacías.
verb_data = [
    {"base_form": "Play", "meaning": "Jugar / tocar", "present": "", "simple_past": "Played", "present_part": "", "past_part": "Played"},
    {"base_form": "Please", "meaning": "Agradar", "present": "", "simple_past": "Pleased", "present_part": "", "past_part": "Pleased"},
    {"base_form": "Practice", "meaning": "Practicar", "present": "", "simple_past": "Praticed", "present_part": "", "past_part": "Praticed"},
    {"base_form": "Prepare", "meaning": "Preparar", "present": "", "simple_past": "Prepared", "present_part": "", "past_part": "Prepared"},
    {"base_form": "Qualify", "meaning": "Calificar", "present": "", "simple_past": "Qualified", "present_part": "", "past_part": "Qualified"},
    {"base_form": "Rain", "meaning": "Llorar", "present": "", "simple_past": "Rained", "present_part": "", "past_part": "Rained"},
    {"base_form": "Receive", "meaning": "Recibir", "present": "", "simple_past": "Received", "present_part": "", "past_part": "Received"},
    {"base_form": "Remember", "meaning": "Acordarse de", "present": "", "simple_past": "Remembered", "present_part": "", "past_part": "Remembered"},
    {"base_form": "Remind", "meaning": "Recordar", "present": "", "simple_past": "Reminded", "present_part": "", "past_part": "Reminded"},
    {"base_form": "Repeat", "meaning": "Repetir", "present": "", "simple_past": "Repeated", "present_part": "", "past_part": "Repeated"},
    {"base_form": "Report", "meaning": "Reportar", "present": "", "simple_past": "Reported", "present_part": "", "past_part": "Reported"},
    {"base_form": "Require", "meaning": "Requerir", "present": "", "simple_past": "Required", "present_part": "", "past_part": "Required"},
    {"base_form": "Return", "meaning": "Regresar", "present": "", "simple_past": "Returned", "present_part": "", "past_part": "Returned"},
    {"base_form": "Search", "meaning": "Buscar", "present": "", "simple_past": "Searched", "present_part": "", "past_part": "Searched"},
    {"base_form": "Sign", "meaning": "Firmar", "present": "", "simple_past": "Signed", "present_part": "", "past_part": "Signed"},
    {"base_form": "Sit", "meaning": "Sentar", "present": "", "simple_past": "Sitted", "present_part": "", "past_part": "Sitted"},
    {"base_form": "Smile", "meaning": "Sonreir", "present": "", "simple_past": "Smiled", "present_part": "", "past_part": "Smiled"},
    {"base_form": "Start", "meaning": "Empezar / comenzar", "present": "", "simple_past": "Started", "present_part": "", "past_part": "Started"},
    {"base_form": "Stop", "meaning": "Parar / detener", "present": "", "simple_past": "Stopped", "present_part": "", "past_part": "Stopped"},
    {"base_form": "Study", "meaning": "Estudiar", "present": "", "simple_past": "Studied", "present_part": "", "past_part": "Studied"},
    {"base_form": "Talk", "meaning": "Hablar", "present": "", "simple_past": "Talked", "present_part": "", "past_part": "Talked"},
    {"base_form": "Touch", "meaning": "Tocar", "present": "", "simple_past": "Touched", "present_part": "", "past_part": "Touched"},
    {"base_form": "Translate", "meaning": "Traducir", "present": "", "simple_past": "Translated", "present_part": "", "past_part": "Translated"},
    {"base_form": "Travel", "meaning": "Viajar", "present": "", "simple_past": "Travelled", "present_part": "", "past_part": "Travelled"},
    {"base_form": "Try", "meaning": "Intentar / probar", "present": "", "simple_past": "Tried", "present_part": "", "past_part": "Tried"},
    {"base_form": "Use", "meaning": "Usar", "present": "", "simple_past": "Used", "present_part": "", "past_part": "Used"},
    {"base_form": "Visit", "meaning": "Visitar", "present": "", "simple_past": "Visited", "present_part": "", "past_part": "Visited"},
    {"base_form": "Wait", "meaning": "Esperar", "present": "", "simple_past": "Waited", "present_part": "", "past_part": "Waited"},
    {"base_form": "Walk", "meaning": "Caminar", "present": "", "simple_past": "Walked", "present_part": "", "past_part": "Walked"},
    {"base_form": "Want", "meaning": "Querer", "present": "", "simple_past": "Wanted", "present_part": "", "past_part": "Wanted"},
    {"base_form": "Watch", "meaning": "Ver", "present": "", "simple_past": "Watched", "present_part": "", "past_part": "Watched"},
    {"base_form": "Wish", "meaning": "Desear", "present": "", "simple_past": "Wished", "present_part": "", "past_part": "Wished"},
    {"base_form": "Work", "meaning": "Trabajar", "present": "", "simple_past": "Worked", "present_part": "", "past_part": "Worked"},
    {"base_form": "Worry", "meaning": "Preocupar", "present": "", "simple_past": "Worried", "present_part": "", "past_part": "Worried"},

]


async def seed_page_34():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 34)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=34,
                    module_type="verbs",
                    subtitle="Regular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 34 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 34 already has {len(existing_verbs)} verbs. Skipping...")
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
            print(f"Successfully added {len(verb_data)} verbs to Page 34")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_34())
