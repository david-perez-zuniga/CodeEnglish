from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Cushion", "es": "Almohadón, cojín"},
    {"en": "Sideboard", "es": "Aparador"},
    {"en": "Bookcase", "es": "Biblioteca, librería"},
    {"en": "Fireplace", "es": "Chimenea"},
    {"en": "Picture", "es": "Cuadro"},
    {"en": "Dining room", "es": "El comedor"},
    {"en": "Living room", "es": "El salón"},
    {"en": "Gas fire", "es": "Estufa de gas"},
    {"en": "Vase", "es": "Florero, jarrón"},
    {"en": "Lamp", "es": "Lámpara"},
    {"en": "Standard lamp", "es": "Lámpara de pie"},
    {"en": "Rocking chair", "es": "Mecedora"},
    {"en": "Table", "es": "Mesa"},
    {"en": "Coffe table", "es": "Mesa baja de salón"},
    {"en": "Furniture", "es": "Muebles, mobiliario"},
    {"en": "Pot plant", "es": "Planta de interior"},
    {"en": "Radiator", "es": "Radiador"},
    {"en": "Clock", "es": "Reloj de pared"},
    {"en": "Magazine rack", "es": "Revistero"},
    {"en": "Chair", "es": "Silla"},
    {"en": "Armchair", "es": "Sillón"},
    {"en": "Couch, sofa or settee", "es": "Sofá"},
    {"en": "Bed-settee", "es": "Sofá cama"},
    {"en": "Television", "es": "Televisión"},
    {"en": "Three-piece suite", "es": "Tresillo"},
    {"en": "Video", "es": "Video"},
    {"en": "Aunt", "es": "Tía"},
    {"en": "Boyfriend", "es": "Novio"},
    {"en": "Brother", "es": "Hermano"},
    {"en": "Brother-in-law", "es": "Cuñado"},
    {"en": "Cousin", "es": "Primo/a"},
    {"en": "Dad", "es": "Pá"},
    {"en": "Daddy", "es": "Papi"},
    {"en": "Daughter", "es": "Hija"},
    {"en": "Daughter-in-law", "es": "Nuera"},
    {"en": "Father", "es": "Padre"},
    {"en": "Father-in-law", "es": "Suegro"},
    {"en": "Girlfriend", "es": "Novia"},
    {"en": "Godfather", "es": "Padrino"},
    {"en": "Godmother", "es": "Madrina"},
    {"en": "Grandad", "es": "Abuelito \"abue\""},
    {"en": "Grandchildren", "es": "Nietos"},
    {"en": "Grandaugther", "es": "Nieta"},
    {"en": "Grandfather", "es": "Abuelo"},
    {"en": "Grandma", "es": "Abuelita, \"abue\""},
    {"en": "Grandmother", "es": "Abuela"},
    {"en": "Grandpa", "es": "Abuelito \"abue\""},
    {"en": "Grandparents", "es": "Abuelos"},
    {"en": "Grandsons", "es": "Nietos"},
    {"en": "Great-grandfather", "es": "Bisabuelo"},
    {"en": "Great-grandmother", "es": "Bisabuela"},
    {"en": "Husband", "es": "Esposo, marido"},
    {"en": "Mother", "es": "Madre"},
    {"en": "Mother-in-law", "es": "Suegra"},
    {"en": "Mom", "es": "Má"},
    {"en": "Mum", "es": "Ma"},
    {"en": "Mummy", "es": "Mami"},
    {"en": "Nephew", "es": "Sobrino"},
    {"en": "Niece", "es": "Sobrina"},
    {"en": "Parents", "es": "Padres"},
    {"en": "Sibling", "es": "Hermano/a"},
    {"en": "Sister", "es": "Hermana"},
    {"en": "Sister-in-law", "es": "Cuñada"},
    {"en": "Son", "es": "Hijo"},
    {"en": "Son-in-law", "es": "Yerno"},
    {"en": "Stepdaughter", "es": "Hijastra"},
    {"en": "Stepmother", "es": "Madrastra"},
    {"en": "Stepfather", "es": "Padrastro"},
    {"en": "Stepson", "es": "Hijastro"},
    {"en": "Uncle", "es": "Tío"},
    {"en": "Wife", "es": "Esposa, mujer"},
    {"en": "Firstborn", "es": "Primogénito"},
    {"en": "Oldest", "es": "El/la mayor"},
    {"en": "Youngest", "es": "El/la menor"},
    {"en": "Tha baby of the family", "es": "El cumiche de la familia"},
    {"en": "Twins", "es": "Gemelos"},
    {"en": "Adopted", "es": "Adoptado"},
    {"en": "Orphan", "es": "Huérfano"},
    {"en": "Relative", "es": "Pariente"},
    {"en": "Acquaintance", "es": "Conocido"},
    {"en": "Generation", "es": "Generación"},
    {"en": "Ancestors", "es": "Antepasados"},
    {"en": "Descendants", "es": "Descendientes"},
    {"en": "Friend", "es": "Amigo/a"},

]


async def seed_page_27():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 27)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=27,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 27"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 27 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 27 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 27")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_27())
