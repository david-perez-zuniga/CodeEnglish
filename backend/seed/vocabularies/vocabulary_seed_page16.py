from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Alive", "es": "Con vida"},
    {"en": "Cetacean", "es": "Cetáceo"},
    {"en": "Captivity", "es": "Cautiverio"},
    {"en": "Companionship", "es": "Compañerismo"},
    {"en": "Species", "es": "Especies"},
    {"en": "Characteristic", "es": "Característica"},
    {"en": "Furthermore", "es": "Mas aún"},
    {"en": "Cooperation", "es": "Cooperación"},
    {"en": "Author", "es": "Autor"},
    {"en": "Female", "es": "Hembra"},
    {"en": "Pond", "es": "Charca, estanque"},
    {"en": "Mate", "es": "Compañero"},
    {"en": "Wounds", "es": "Heridas"},
    {"en": "Circumstances", "es": "Circunstancias"},
    {"en": "Abstract", "es": "Abstracto"},
    {"en": "Dominant", "es": "Dominante"},
    {"en": "Unique", "es": "Único"},
    {"en": "Genuine", "es": "Genuino"},
    {"en": "Behavior", "es": "Conducta"},
    {"en": "Desire", "es": "Deseo"},
    {"en": "Reward", "es": "Recompensa"},
    {"en": "Ear", "es": "Oído, oreja"},
    {"en": "Rather than", "es": "En vez de"},
    {"en": "Degree", "es": "Grado"},
    {"en": "Layers", "es": "Capas"},
    {"en": "According to", "es": "Según, de acuerdo a"},
    {"en": "Limited extent", "es": "Extensión limitada"},
    {"en": "Nevertheless", "es": "Sin embargo"},
    {"en": "(to) consult", "es": "Consultar"},
    {"en": "(to) seal", "es": "Sellar"},
    {"en": "(to) turn", "es": "Doblar"},
    {"en": "(to) register", "es": "Registrar"},
    {"en": "(to) weigh", "es": "Pesar"},
    {"en": "(to) examine", "es": "Examinar"},
    {"en": "(to) rip off", "es": "Rasgar"},
    {"en": "(to) tie", "es": "Amarrar, atar"},
    {"en": "(to) insure", "es": "Asegurar"},
    {"en": "(to) stick", "es": "Adherir, pegar"},
    {"en": "Post office", "es": "Oficina de correo"},
    {"en": "Air mail", "es": "Domestico, nacional"},
    {"en": "Simply", "es": "Simplemente"},
    {"en": "Ancient", "es": "Antiguo"},
    {"en": "Human beings", "es": "Seres humanos"},
    {"en": "Greek", "es": "Griego"},
    {"en": "Roman", "es": "Romano"},
    {"en": "Sailor", "es": "Navegador"},
    {"en": "Aquarium", "es": "Acuario"},
    {"en": "Performer", "es": "Artista, ejecutante"},
    {"en": "Success", "es": "Éxito"},
    {"en": "Fish", "es": "Pescado"},
    {"en": "Mammals", "es": "Mamíferos"},
    {"en": "Matey", "es": "Amistoso, campechano"},
    {"en": "Whales", "es": "Ballenas"},
    {"en": "Dolphin", "es": "Delfín"},
    {"en": "Porpoises", "es": "Marsopas"},
    {"en": "Close", "es": "Cerca"},
    {"en": "Relative", "es": "Parientes"},
    {"en": "Warm blood", "es": "Sangre calientes"},
    {"en": "Creatures", "es": "Criaturas"},
    {"en": "Gills", "es": "Agallas, branquias"},
    {"en": "Hole", "es": "Hoyo"},
    {"en": "Lungs", "es": "Pulmones"},
    {"en": "Fresh water", "es": "Agua fresca, agua dulce"},
    {"en": "Thus", "es": "Por lo tanto"},
    {"en": "Adjustment", "es": "Ajuste"},
    {"en": "Marine environment", "es": "Medio ambiente marino"},
    {"en": "Able", "es": "Capaz"},
    {"en": "Resources", "es": "Recursos, medios"},
    {"en": "Technique", "es": "Técnica"},
    {"en": "Mysterious", "es": "Misteriosos"},
    {"en": "Knots", "es": "Nudos"},
    {"en": "Equal", "es": "Igual"},
    {"en": "Engines", "es": "Maquinas"},
    {"en": "Muscular system", "es": "Sistema muscular"},
    {"en": "Angle", "es": "Angulo"},
    {"en": "Incidentally", "es": "A propósito"},
    {"en": "Soft", "es": "Suave"},
    {"en": "Scales", "es": "Escamas"},
    {"en": "Tail", "es": "Rabo, cola"},
    {"en": "Depth", "es": "Profundidad"},
    {"en": "Beneath", "es": "Debajo"},
    {"en": "Nitrogen", "es": "Nitrógeno"},
    {"en": "Acute", "es": "Agudo"},
    {"en": "Crude", "es": "Ordinario"},
    {"en": "Obstacles", "es": "Obstáculos"},
    {"en": "Wires", "es": "Alambres"},
    {"en": "The bends", "es": "Parálisis que le da a los buceadores"},
    {"en": "(to) call on", "es": "Visitar"},
    {"en": "(to) cash", "es": "Hacer efectivo"},
    {"en": "Rate", "es": "Porcentaje"},
    {"en": "Bulletin", "es": "Boletín, comunicado"},
    {"en": "Ounce", "es": "Onza"},
    {"en": "At most", "es": "Al menos, por lo menos"},
    {"en": "Interior", "es": "Interior"},
    {"en": "Sailing", "es": "Navegación"},
    {"en": "Delay", "es": "Retraso, atrasar"},
    {"en": "Christmas cards", "es": "Tarjetas navideñas"},
    {"en": "Flap", "es": "Solapa de sobre, oreja"},
    {"en": "Special delivery", "es": "Entrega inmediata"},
    {"en": "Addressee", "es": "Destinatario"},
    {"en": "Receipt", "es": "Recibo"},
    {"en": "Proof", "es": "Prueba"},

]


async def seed_page_16():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 16)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=16,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 16"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 16 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 16 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 16")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_16())
