from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Plum", "es": "Ciruela"},
    {"en": "Peach", "es": "Melocotón"},
    {"en": "Apple", "es": "Manzana"},
    {"en": "Fig", "es": "Higo"},
    {"en": "Pear", "es": "Pera"},
    {"en": "Nut", "es": "Nuez"},
    {"en": "Almond", "es": "Almendra"},
    {"en": "Apricot", "es": "Albaricoque"},
    {"en": "Banana", "es": "Plátano"},
    {"en": "Olive", "es": "Aceituna"},
    {"en": "Grape", "es": "Uva"},
    {"en": "Raisin", "es": "Pasa"},
    {"en": "Strawberry", "es": "Fresa"},
    {"en": "Melon", "es": "Melón"},
    {"en": "Watermelon", "es": "Sandia"},
    {"en": "Pineapple", "es": "Piña"},
    {"en": "(to) peel", "es": "Pelar"},
    {"en": "(to) cut up", "es": "Tajar, cortar"},
    {"en": "(to) get ripe", "es": "Madurarse"},
    {"en": "(to) ripe", "es": "Madurarse"},
    {"en": "(to) bake", "es": "Hornear"},
    {"en": "(to) stand", "es": "Tolerar"},
    {"en": "(to) tolerate", "es": "Tolerar"},
    {"en": "Fruit salad", "es": "Ensalada de frutas"},
    {"en": "Juicer", "es": "Mas jugoso(a), (os)"},
    {"en": "Navel orange", "es": "Naranja sin semilla"},
    {"en": "Seed", "es": "Semilla"},
    {"en": "Eating apples", "es": "Manzanas rojas"},
    {"en": "Cooking apples", "es": "Manzanas verdes"},
    {"en": "Pie", "es": "Pastel"},
    {"en": "Eggplant", "es": "Berenjena"},
    {"en": "Tangerine", "es": "Mandarina"},
    {"en": "Grapefruit", "es": "Toronja"},
    {"en": "Asparagus", "es": "Espárragos"},
    {"en": "Cast", "es": "Reparto, molde"},
    {"en": "Stage", "es": "Escenario"},
    {"en": "Orchestra seats", "es": "Platea orquesta"},
    {"en": "Balcony", "es": "Balcón"},
    {"en": "Disappointed", "es": "Decepcionado"},
    {"en": "Stiff", "es": "Rígido, tieso"},
    {"en": "Scenery", "es": "Escenario"},
    {"en": "Revue", "es": "Revista de teatro"},
    {"en": "Bewildered", "es": "Sorprendido, perplejo"},
    {"en": "Passerby", "es": "Transeúnte"},
    {"en": "Sack", "es": "Costal"},
    {"en": "Uptown", "es": "La parte alta de la ciudad"},
    {"en": "I beg your pardon", "es": "Excúseme"},
    {"en": "Stranger", "es": "Extraño"},
    {"en": "Otherwise", "es": "De otro modo"},
    {"en": "Pretty sure", "es": "Muy seguro"},
    {"en": "Aisle", "es": "Pasillo"},
    {"en": "(to) fill up", "es": "Llenar algo"},
    {"en": "(to) smash up", "es": "Chocar con"},
    {"en": "(to) tow", "es": "Remolcar, tomar consigo"},
    {"en": "(to) notice", "es": "Observar, fijarse en"},
    {"en": "(to) budge", "es": "Mover(se)"},
    {"en": "(to) blow out", "es": "Reventar(se), soplar, apagar"},
    {"en": "(to) blow up", "es": "Explotar, inflar"},
    {"en": "(to) blow away", "es": "Llevarse, arrancar"},
    {"en": "(to) blow down", "es": "Derribar"},
    {"en": "(to) break off", "es": "Romper"},
    {"en": "Bumper", "es": "Parachoques"},
    {"en": "Grease", "es": "Grasa"},
    {"en": "Mark", "es": "Marca"},
    {"en": "Radiator", "es": "Radiador"},
    {"en": "Battery", "es": "Batería"},
    {"en": "Tire", "es": "Llanta"},
    {"en": "Tire gauge", "es": "Medidor de aire"},
    {"en": "Windshield", "es": "Vidrio delantero, para brisas"},
    {"en": "Wiper", "es": "Parabrisas"},
    {"en": "Spare tire", "es": "Llanta de repuesto"},
    {"en": "Tow car", "es": "Grúa"},
    {"en": "Ditch", "es": "Zanja"},
    {"en": "Below", "es": "Abajo, por debajo"},
    {"en": "Puncture", "es": "Pinchazo, perforación"},
    {"en": "Leak", "es": "Fuga pequeña"},
    {"en": "Trunk", "es": "Baúl, maletera"},
    {"en": "Garlic", "es": "Ajo"},
    {"en": "Pithy", "es": "Meduloso"},
    {"en": "Cabbage", "es": "Repollo"},
    {"en": "Crab", "es": "Cangrejo"},
    {"en": "Fascinating", "es": "Fascinante"},
    {"en": "Frightened", "es": "Asustado"},
    {"en": "Frightening", "es": "Espantoso"},
    {"en": "Picturesque", "es": "Pintoresco"},
    {"en": "Scared", "es": "Asustado"},
    {"en": "(to) inquire", "es": "Investigar"},
    {"en": "(to) board", "es": "Abordar"},
    {"en": "(to) claim", "es": "Reclamar"},
    {"en": "(to) seek", "es": "Buscar"},
    {"en": "Agent", "es": "Agente"},
    {"en": "Ticket", "es": "Boleto"},
    {"en": "(to) disparage", "es": "Menospreciar"},
    {"en": "Toothache", "es": "Dolor de dientes"},
    {"en": "Backache", "es": "Dolor de espalda"},
    {"en": "Stomachpain", "es": "Dolor de estomago"},
    {"en": "Fare", "es": "Tarifa"},
    {"en": "One way ticket", "es": "Boleto de ida"},

]


async def seed_page_18():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 18)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=18,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 18"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 18 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 18 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 18")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_18())
