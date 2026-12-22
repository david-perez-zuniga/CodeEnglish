from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Return ticket", "es": "Boleto de ida y vuelta"},
    {"en": "Through train", "es": "Tren expreso"},
    {"en": "Time table", "es": "Horario"},
    {"en": "Berth", "es": "Camarote, atracar"},
    {"en": "Sleeper", "es": "Coche dormitorio"},
    {"en": "Aisle", "es": "Pasillo"},
    {"en": "Taste", "es": "Gusto"},
    {"en": "Trunk", "es": "Baúl"},
    {"en": "Rairoad station", "es": "Estación ferroviaria"},
    {"en": "Dining car", "es": "Vagón restaurante"},
    {"en": "Club car", "es": "Coche salón"},
    {"en": "Pullman seat", "es": "Asiento mas grande"},
    {"en": "Unless", "es": "A menos que"},
    {"en": "Beforehand", "es": "De antemano"},
    {"en": "Disturbance", "es": "Perturbación"},
    {"en": "Pocketbook", "es": "Billetera"},
    {"en": "Helpful", "es": "Útil, provechoso"},
    {"en": "Porter", "es": "Portero"},
    {"en": "Safer", "es": "Mas seguro"},
    {"en": "(to) draw up at", "es": "Aproximarse a"},
    {"en": "(to) speed of", "es": "Aumentar la velocidad"},
    {"en": "(to) go up", "es": "Subir (precios)"},
    {"en": "Elderly", "es": "Mayor (edad)"},
    {"en": "Curb", "es": "Bordillo (de una calle)"},
    {"en": "Rack", "es": "Porta equipaje"},
    {"en": "Bag", "es": "Valija"},
    {"en": "Macadam", "es": "Material para hacer carreteras"},
    {"en": "Wreck", "es": "Choque, desastre"},
    {"en": "Motorist", "es": "Automovilista"},
    {"en": "Attendant", "es": "Bombero"},
    {"en": "(to) park", "es": "Estacionar"},
    {"en": "(to) cheer", "es": "Animar, alegrar"},
    {"en": "(to) throw", "es": "Tirar"},
    {"en": "(to) get in", "es": "Entrar"},
    {"en": "(to) score a run", "es": "Anotar una carrera"},
    {"en": "(to) hit", "es": "Golpear"},
    {"en": "(to) swing", "es": "Columpiarse"},
    {"en": "(to) belong to", "es": "Pertenecer a"},
    {"en": "(to) land", "es": "Aterrizar, caer"},
    {"en": "(to) alternate", "es": "Alternar"},
    {"en": "So long", "es": "Mucho tiempo"},
    {"en": "Grandstand", "es": "Tribuna"},
    {"en": "Bleachers", "es": "Gradas descubiertas"},
    {"en": "Shady", "es": "Sombreado"},
    {"en": "Gate", "es": "Puerta"},
    {"en": "Besides", "es": "Además de"},
    {"en": "Curves", "es": "Curvas"},
    {"en": "Generous", "es": "Generoso"},
    {"en": "Opportunity", "es": "Oportunidad"},
    {"en": "Chance", "es": "Oportunidad"},
    {"en": "Score", "es": "Anotación"},
    {"en": "Except", "es": "Excepto"},
    {"en": "Batter", "es": "Bateador"},
    {"en": "Field", "es": "Campo"},
    {"en": "Within", "es": "Dentro de"},
    {"en": "Whoever", "es": "Quien sea"},
    {"en": "Mask", "es": "Mascara"},
    {"en": "Pad", "es": "Pechera, cojín, almohadilla"},
    {"en": "Chest", "es": "Pecho"},
    {"en": "Umpire", "es": "Juez"},
    {"en": "Near sighted", "es": "Miope"},
    {"en": "(to) mind", "es": "Molestar"},
    {"en": "(to) jot down", "es": "Anotar"},
    {"en": "(to) alter", "es": "Alterar"},
    {"en": "(to) suit", "es": "Tallar, medir"},
    {"en": "(to) fit", "es": "Tallar, medir"},
    {"en": "(to) get fat", "es": "Engordar"},
    {"en": "(to) get thin", "es": "Adelgazar"},
    {"en": "Baggage", "es": "Equipaje"},
    {"en": "Strap", "es": "Correa, faja"},
    {"en": "Blind", "es": "Ciego"},
    {"en": "Gear", "es": "Cambio (primera, segunda...)"},
    {"en": "Rear", "es": "Parte trasera"},
    {"en": "Radius", "es": "Radio (distancia)"},
    {"en": "License", "es": "Licencia"},
    {"en": "Gracious", "es": "Gracioso"},
    {"en": "Desire", "es": "Deseo, anhelo, propósito"},
    {"en": "(to) dial", "es": "Marcar"},
    {"en": "(to) locate", "es": "Localizar"},
    {"en": "(to) write down", "es": "Anotar"},
    {"en": "(to) ring", "es": "Sonar, repicar"},
    {"en": "(to) hold the line", "es": "Mantener la línea"},
    {"en": "(to) fade", "es": "Que se pierde la voz"},
    {"en": "(to) jiggle", "es": "Zangolotear, menear"},
    {"en": "(to) hang up", "es": "Colgar"},
    {"en": "(to) cut off", "es": "Cortar"},
    {"en": "Wrong number", "es": "Numero equivocado"},
    {"en": "Private residence", "es": "Residencia privada"},
    {"en": "Party", "es": "Persona que desea hablar por teléfono"},
    {"en": "Telephone book", "es": "Guía telefónica"},
    {"en": "Exporter", "es": "Exportador"},
    {"en": "Client", "es": "Cliente"},
    {"en": "At present", "es": "Actualmente"},
    {"en": "Shortly", "es": "Pronto"},
    {"en": "Soon", "es": "Pronto"},
    {"en": "Ocassionally", "es": "Ocasionalmente"},
    {"en": "Louder", "es": "Mas alto (voz)"},
    {"en": "Scarcely", "es": "Apenas, casi no"},
    {"en": "(to) grill", "es": "Asar"},

]


async def seed_page_19():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 19)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=19,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 19"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 19 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 19 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 19")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_19())
