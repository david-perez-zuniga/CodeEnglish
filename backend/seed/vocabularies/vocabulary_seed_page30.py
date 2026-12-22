from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Groundhog", "es": "Marmota"},
    {"en": "Hamster", "es": "Hámster"},
    {"en": "Hare", "es": "Liebre"},
    {"en": "Hedgehog", "es": "Erizo"},
    {"en": "Hen", "es": "Gallina"},
    {"en": "Hippopotamus", "es": "Hipopótamo"},
    {"en": "Horse", "es": "Caballo"},
    {"en": "Hyena", "es": "Hiena"},
    {"en": "Iguana", "es": "Iguana"},
    {"en": "Jackal", "es": "Chacal"},
    {"en": "Jaguar", "es": "Jaguar"},
    {"en": "Kangaroo", "es": "Canguro"},
    {"en": "Lamb", "es": "Cordero"},
    {"en": "Leopard", "es": "Leopardo"},
    {"en": "Lion", "es": "León"},
    {"en": "Lobster", "es": "Langosta de mar"},
    {"en": "Locust", "es": "Langosta"},
    {"en": "Lynx", "es": "Lince"},
    {"en": "Mammoth", "es": "Mamut"},
    {"en": "Mare", "es": "Yegua"},
    {"en": "Mole", "es": "Topo"},
    {"en": "Monkey", "es": "Mono"},
    {"en": "Moose", "es": "Alce"},
    {"en": "Mosquito", "es": "Mosquito"},
    {"en": "Mountain lion", "es": "Puma"},
    {"en": "Mouse", "es": "Ratón"},
    {"en": "Mule", "es": "Mula"},
    {"en": "Octopus", "es": "Pulpo"},
    {"en": "Orangutan", "es": "Orangután"},
    {"en": "Ostrich", "es": "Avestruz"},
    {"en": "Otter", "es": "Nutria"},
    {"en": "Owl", "es": "Lechuza"},
    {"en": "Ox", "es": "Buey"},
    {"en": "Oyster", "es": "Ostra"},
    {"en": "Panda", "es": "Oso panda"},
    {"en": "Panther", "es": "Pantera"},
    {"en": "Parakeet", "es": "Periquito"},
    {"en": "Parrot", "es": "Loro"},
    {"en": "Peacock", "es": "Pavo real"},
    {"en": "Pelican", "es": "Pelicano"},
    {"en": "Penguin", "es": "Pingüino"},
    {"en": "Pheasant", "es": "Faisán"},
    {"en": "Pig", "es": "Cerdo"},
    {"en": "Pigeon or dove", "es": "Paloma"},
    {"en": "Pony", "es": "Poni"},
    {"en": "Porcupine", "es": "Puercoespín"},
    {"en": "Rabbit", "es": "Conejo"},
    {"en": "Raccoon", "es": "Mapache"},
    {"en": "Rat", "es": "Rata"},
    {"en": "Reindeer", "es": "Reno"},
    {"en": "Rhinoceros", "es": "Rinoceronte"},
    {"en": "Salamander", "es": "Salamandra"},
    {"en": "Scorpion", "es": "Escorpión"},
    {"en": "Sea lion", "es": "León (lobo) marino"},
    {"en": "Seal", "es": "Foca"},
    {"en": "Shark", "es": "Tiburón"},
    {"en": "Sheep", "es": "Oveja"},
    {"en": "Sloth", "es": "Perezoso"},
    {"en": "Slug", "es": "Babosa"},
    {"en": "Snail", "es": "Caracol"},
    {"en": "Snake", "es": "Serpiente"},
    {"en": "Spider", "es": "Araña"},
    {"en": "Squirrel", "es": "Ardilla"},
    {"en": "Stork", "es": "Cigüeña"},
    {"en": "Swan", "es": "Cisne"},
    {"en": "Tiger", "es": "Tigre"},
    {"en": "Toad", "es": "Sapo"},
    {"en": "Tortoise", "es": "Tortuga de tierra"},
    {"en": "Tropical fish", "es": "Pez tropical"},
    {"en": "Turkey", "es": "Pavo"},
    {"en": "Turtle", "es": "Tortuga de agua"},
    {"en": "Viper", "es": "Víbora"},
    {"en": "Vulture", "es": "Buitre"},
    {"en": "Walrus", "es": "Morsa"},
    {"en": "Wasp", "es": "Avispa"},
    {"en": "Weasel", "es": "Comadreja"},
    {"en": "Whale", "es": "Ballena"},
    {"en": "Wild boar", "es": "Jabalí"},
    {"en": "Wolf", "es": "Lobo"},
    {"en": "Worm", "es": "Gusano"},
    {"en": "Zebra", "es": "Cebra"},

]


async def seed_page_30():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 30)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=30,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 30"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 30 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 30 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 30")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_30())
