from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Remarkable", "es": "Notable, sorprendente"},
    {"en": "Adversarial", "es": "De confrontación"},
    {"en": "Dry", "es": "Seco"},
    {"en": "Somewhat", "es": "Algo, un tanto"},
    {"en": "War", "es": "Guerra"},
    {"en": "Witty", "es": "Ingenioso"},
    {"en": "Settings", "es": "Marco o disposición"},
    {"en": "Speech", "es": "Discurso"},
    {"en": "Bounderies", "es": "Limites"},
    {"en": "Intricate", "es": "Complicado, intricado"},
    {"en": "Keen", "es": "Entusiasta"},
    {"en": "Human", "es": "Humano"},
    {"en": "Abroad", "es": "En el extranjero"},
    {"en": "Abrupt", "es": "Repentino, súbito"},
    {"en": "Acclaim", "es": "Aclamar"},
    {"en": "Actually", "es": "En realidad"},
    {"en": "Adverse", "es": "Adverso, desfavorable"},
    {"en": "Advice", "es": "Consejos"},
    {"en": "Disapproval", "es": "Desaprobación"},
    {"en": "Disruptive", "es": "Perjudicial, negativo"},
    {"en": "Haphazardly", "es": "Descuidadamente"},
    {"en": "Persistent", "es": "Continuo, constante"},
    {"en": "Wide", "es": "Ancho, grande"},
    {"en": "Widely", "es": "Extensamente"},
    {"en": "Broadly", "es": "En general"},
    {"en": "Truly", "es": "Verdaderamente"},
    {"en": "Praise", "es": "Elogios"},
    {"en": "Appealing", "es": "Atractivo, atrayente"},
    {"en": "Arbitrary", "es": "Arbitrario"},
    {"en": "Persistence", "es": "Perseverancia"},
    {"en": "Suddenly", "es": "De repente, pronto"},
    {"en": "Carelessly", "es": "Sin la debida atención"},
    {"en": "Constantly", "es": "Constantemente"},
    {"en": "Disruption", "es": "Trastorno, alteración"},
    {"en": "Unfavorably", "es": "Desfavorablemente"},
    {"en": "Attractively", "es": "Con mucho gusto"},
    {"en": "Disturbing", "es": "Perturbador, inquietante"},
    {"en": "Passage", "es": "Callejón, pasaje"},
    {"en": "Uneasy", "es": "Inquieto, preocupado"},
    {"en": "Advent", "es": "Llegada, advenimiento"},
    {"en": "Agile", "es": "Ágil"},
    {"en": "Albeit", "es": "Si bien es cierto que"},
    {"en": "Celebrated", "es": "Celebre, famoso"},
    {"en": "Contemporary", "es": "Contemporáneo"},
    {"en": "Encourage", "es": "Animar, alentar"},
    {"en": "Energetic", "es": "Lleno de energía"},
    {"en": "Frail", "es": "Débil, delicado"},
    {"en": "Worthwile", "es": "Que vale la pena"},
    {"en": "Plotting", "es": "Conspiración, graficado"},
    {"en": "Inspire", "es": "Inspirar"},
    {"en": "Attract", "es": "Atraer"},
    {"en": "Appeal", "es": "Atraer, apelar"},
    {"en": "Benefit", "es": "Beneficio, bien"},
    {"en": "Allure", "es": "Atractivo, encanto"},
    {"en": "Fragile", "es": "Frágil"},
    {"en": "Famous", "es": "Famoso"},
    {"en": "Allowable", "es": "Deducible, desgrabable"},
    {"en": "Secretly", "es": "Secretamente"},
    {"en": "Current", "es": "Actual"},
    {"en": "Encouraging", "es": "Alentador, esperanzador"},
    {"en": "Alluring", "es": "Seductor"},
    {"en": "Renowned", "es": "De renombre, renombrado"},
    {"en": "Unknown", "es": "Desconocido"},
    {"en": "Dissaprove", "es": "Rechazar, no aprobar"},
    {"en": "Rewarding", "es": "Gratificante, provechoso"},
    {"en": "Vigorous", "es": "Energético"},
    {"en": "Advantageous", "es": "Ventajoso, favorable"},
    {"en": "Refine", "es": "Refinar"},
    {"en": "Disappoint", "es": "Decepcionar"},
    {"en": "Disrupt", "es": "Perturbar"},
    {"en": "Discourage", "es": "Desalentar, desanimar"},
    {"en": "Dispense", "es": "Dar, ofrecer"},
    {"en": "Alter", "es": "Cambiar, alternar"},
    {"en": "Ancient", "es": "Antiguo"},
    {"en": "Conform", "es": "Ajustarse, cumplir"},
    {"en": "Detect", "es": "Detectar"},
    {"en": "Enrich", "es": "Enriquecer"},
    {"en": "Intensify", "es": "Intensificar, redoblar"},
    {"en": "Intolerable", "es": "Intolerable"},
    {"en": "Propose", "es": "Proponer"},
    {"en": "Restore", "es": "Restablecer, devolver"},
    {"en": "Vital", "es": "Esencial"},
    {"en": "Indispensable", "es": "Indispensable"},
    {"en": "Adapt", "es": "Adaptar"},
    {"en": "Notice", "es": "Letrero, aviso"},
    {"en": "Intense", "es": "Intenso, profundo"},
    {"en": "Modify", "es": "Modificar"},
    {"en": "Enhance", "es": "Mejorar, aumentar"},
    {"en": "Unbearable", "es": "Insoportable"},
    {"en": "Inspiring", "es": "Inspirador"},
    {"en": "Proposal", "es": "Propuesta"},
    {"en": "Suggestion", "es": "Sugerencia"},
    {"en": "Evolved", "es": "Evolucionado"},
    {"en": "Environmental", "es": "Ambiental"},
    {"en": "Flow", "es": "Fluir, afluencia, chorro"},
    {"en": "Revitalize", "es": "Vigorizar, darle"},
    {"en": "Ambiguous", "es": "Ambiguo"},
    {"en": "Board", "es": "Tabla"},

]


async def seed_page_24():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 24)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=24,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 24"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 24 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 24 already has {len(existing_vocab)} vocabulary items. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for vocab_item in vocabulary_data:
                vocab = Vocabulary(
                    pages_id=page.id,
                    page_number=page.page_number,
                    word=vocab_item["en"],
                    meaning=vocab_item["es"]
                )
                session.add(vocab)

            await session.commit()
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 24")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_24())
