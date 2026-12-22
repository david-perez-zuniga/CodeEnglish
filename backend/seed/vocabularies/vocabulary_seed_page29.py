from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Nail", "es": "Uña, garra"},
    {"en": "Vein", "es": "Vena"},
    {"en": "Nape", "es": "Nuca"},
    {"en": "Temple", "es": "Sien"},
    {"en": "Chin", "es": "Mentón"},
    {"en": "Beard", "es": "Barba"},
    {"en": "Sideburns", "es": "Patillas"},
    {"en": "Moustache", "es": "Bigotes"},
    {"en": "Eyeballs", "es": "Globos oculares"},
    {"en": "Lobules", "es": "Lóbulos"},
    {"en": "Nostrils", "es": "Fosas nasales"},
    {"en": "Tongue", "es": "Lengua"},
    {"en": "Throat", "es": "Garganta"},
    {"en": "Torso", "es": "Torso"},
    {"en": "Thorax", "es": "Tórax"},
    {"en": "Sternum", "es": "Esternón"},
    {"en": "Breasts", "es": "Mamas"},
    {"en": "Abdomen", "es": "Vientre"},
    {"en": "Belly", "es": "Barriga, panza"},
    {"en": "Upper addomen", "es": "Epigastrio"},
    {"en": "Pelvis", "es": "Pelvis"},
    {"en": "Buttocks", "es": "Nalgas"},
    {"en": "Sex organs", "es": "Genitales"},
    {"en": "Forearm", "es": "Antebrazo"},
    {"en": "Palm", "es": "Palma"},
    {"en": "Instep", "es": "Empeine"},
    {"en": "Sole", "es": "Planta"},
    {"en": "Appendix", "es": "Apéndice"},
    {"en": "Spleen", "es": "Bazo"},
    {"en": "Colon", "es": "Colon"},
    {"en": "Duodenum", "es": "Duodeno"},
    {"en": "Bowels or intestines", "es": "Intestinos"},
    {"en": "Pancreas", "es": "Páncreas"},
    {"en": "Left and right kidney", "es": "Riñón izquierdo y derecho"},
    {"en": "Bladder", "es": "Vejiga"},
    {"en": "Gall bladder", "es": "Vesícula biliar"},
    {"en": "Flesh", "es": "Carne"},
    {"en": "Skeleton", "es": "Esqueleto"},
    {"en": "Ant", "es": "Hormiga"},
    {"en": "Antelope", "es": "Antílope"},
    {"en": "Ass", "es": "Asno, burro"},
    {"en": "Bat", "es": "Murciélago"},
    {"en": "Bear", "es": "Oso"},
    {"en": "Bee", "es": "Abeja"},
    {"en": "Bird", "es": "Pájaro, ave"},
    {"en": "Bison", "es": "Bisonte"},
    {"en": "Buffalo", "es": "Búfalo"},
    {"en": "Bull", "es": "Toro"},
    {"en": "Butterfly", "es": "Mariposa"},
    {"en": "Calf", "es": "Ternero"},
    {"en": "Camel", "es": "Camello"},
    {"en": "Canary", "es": "Canario"},
    {"en": "Cat", "es": "Gato"},
    {"en": "Centipede", "es": "Ciempiés"},
    {"en": "Chameleon", "es": "Camaleón"},
    {"en": "Cheetah", "es": "Cheetah"},
    {"en": "Chicken", "es": "Pollo"},
    {"en": "Chimpanzee", "es": "Chimpancé"},
    {"en": "Cock", "es": "Gallo"},
    {"en": "Cockroach", "es": "Cucaracha"},
    {"en": "Condor", "es": "Cóndor"},
    {"en": "Cougar", "es": "Puma"},
    {"en": "Cow", "es": "Vaca"},
    {"en": "Coyote", "es": "Coyote"},
    {"en": "Crab", "es": "Cangrejo"},
    {"en": "Crocodile", "es": "Cocodrilo"},
    {"en": "Crow", "es": "Cuervo"},
    {"en": "Deer", "es": "Ciervo"},
    {"en": "Dog", "es": "Perro"},
    {"en": "Dolphin", "es": "Delfín"},
    {"en": "Donkey", "es": "Asno, burro"},
    {"en": "Dragonfly", "es": "Libélula"},
    {"en": "Dromedary", "es": "Dromedario"},
    {"en": "Duck", "es": "Pato"},
    {"en": "Eagle", "es": "Águila"},
    {"en": "Elephant", "es": "Elefante"},
    {"en": "Falcon", "es": "Halcón"},
    {"en": "Fish", "es": "Pez"},
    {"en": "Fly", "es": "Mosca"},
    {"en": "Fox", "es": "Zorro"},
    {"en": "Frog", "es": "Rana"},
    {"en": "Giraffe", "es": "Jirafa"},
    {"en": "Goat", "es": "Cabra"},
    {"en": "Goldfish", "es": "Pez de colores"},
    {"en": "Goose", "es": "Ganso"},
    {"en": "Gorilla", "es": "Gorila"},

]


async def seed_page_29():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 29)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=29,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 29"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 29 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 29 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 29")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_29())
