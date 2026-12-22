from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Tin opener", "es": "Abrelatas"},
    {"en": "Food mixer", "es": "Batidora"},
    {"en": "Bowl", "es": "Bol, tazón"},
    {"en": "Coffee pot", "es": "Cafetera"},
    {"en": "Saucepan", "es": "Cazo, cacerola"},
    {"en": "Casserole", "es": "Cazuela"},
    {"en": "Pan", "es": "Cazuela, sartén"},
    {"en": "Cooker", "es": "Cocina"},
    {"en": "Freezer", "es": "Congelador"},
    {"en": "Cutlery", "es": "Cubertería"},
    {"en": "Garbage can", "es": "Cubo de la basura"},
    {"en": "Spoon", "es": "Cuchara"},
    {"en": "Dessertspoon", "es": "Cuchara de postre"},
    {"en": "Tablespoon", "es": "Cuchara de servir"},
    {"en": "Soup spoon", "es": "Cuchara sopera"},
    {"en": "Teaspoon", "es": "Cucharilla"},
    {"en": "Ladle", "es": "Cucharon"},
    {"en": "Knife", "es": "Cuchillo"},
    {"en": "Bread knife", "es": "Cuchillo del pan"},
    {"en": "Sink", "es": "Fregadero"},
    {"en": "Fridge", "es": "Nevera"},
    {"en": "Grill", "es": "Parilla, gratinador"},
    {"en": "Tap", "es": "Grifo"},
    {"en": "Oven", "es": "Horno"},
    {"en": "Microwave", "es": "Horno microondas"},
    {"en": "Jug", "es": "Jarra"},
    {"en": "Washing machine", "es": "Lavadora"},
    {"en": "Dishwasher", "es": "Lava platos"},
    {"en": "Pot", "es": "Olla"},
    {"en": "Pressure cooker", "es": "Olla de presión"},
    {"en": "Bread bin", "es": "Panera"},
    {"en": "Dish", "es": "Plato"},
    {"en": "Soup plate", "es": "Plato sopero"},
    {"en": "Corkscrew", "es": "Sacacorchos"},
    {"en": "Frying pan", "es": "Sartén"},
    {"en": "Tumble dryer", "es": "Secadora"},
    {"en": "Tea set", "es": "Servicio de te"},
    {"en": "Ironing board", "es": "Planchador"},
    {"en": "Stool", "es": "Taburete"},
    {"en": "Lid of a pot", "es": "Tapadera d cazuela"},
    {"en": "Cup", "es": "Taza"},
    {"en": "Fork", "es": "Tenedor"},
    {"en": "Teapot", "es": "Tetera"},
    {"en": "Scissors", "es": "Tijeras"},
    {"en": "Toaster", "es": "Tostadora"},
    {"en": "Crockery", "es": "Vajilla"},
    {"en": "Glass", "es": "Vaso"},
    {"en": "Carpet", "es": "Alfombra"},
    {"en": "Pillow", "es": "Almohada"},
    {"en": "Bolster", "es": "Almohadón"},
    {"en": "Wardrobe", "es": "Armario"},
    {"en": "Armchair", "es": "Butaca, sillon"},
    {"en": "Bed", "es": "Cama"},
    {"en": "Double bed", "es": "Cama de matrimonio"},
    {"en": "Single bed", "es": "Cama individual"},
    {"en": "Bedspread or quilt", "es": "Colcha, cubrecama"},
    {"en": "Mattress", "es": "Colchón"},
    {"en": "Chest of drawers", "es": "Cómoda"},
    {"en": "Curtain", "es": "Cortina"},
    {"en": "Quilt", "es": "Edredón"},
    {"en": "Mirror", "es": "Espejo"},
    {"en": "Pillow case", "es": "Funda de almohada"},
    {"en": "Jewel-case", "es": "Joyero"},
    {"en": "Reading lamp", "es": "Lámpara mesilla de noche"},
    {"en": "Bunk beds", "es": "Litera"},
    {"en": "Blanket", "es": "Manta, cobija, frazada"},
    {"en": "Bedside table", "es": "Mesita de noche"},
    {"en": "Coat hanger", "es": "Percha"},
    {"en": "Alarm clock", "es": "Reloj despertador"},
    {"en": "Bedding", "es": "Ropa de cama"},
    {"en": "Sheet", "es": "Sabana"},
    {"en": "Telephone", "es": "Teléfono"},
    {"en": "Dressing table", "es": "Tocador"},
    {"en": "Bath mat", "es": "Alfombra de baño"},
    {"en": "Bathroom cabinet", "es": "Armario del cuarto de baño"},
    {"en": "Bath", "es": "Bañera"},
    {"en": "Toilet, bathroom", "es": "Baño, lavabo, inodoro"},
    {"en": "Medicine cabinet", "es": "Botiquín"},
    {"en": "Tooth brush", "es": "Cepillo de dientes"},
    {"en": "Hair brush", "es": "Cepillo para el cabello"},
    {"en": "Shampoo", "es": "Champú"},
    {"en": "Shower", "es": "Ducha"},
    {"en": "Sponge", "es": "Esponja"},
    {"en": "Shower gel", "es": "Gel de ducha"},
    {"en": "Soap", "es": "Jabón"},
    {"en": "Washbasin or sink", "es": "Lavabo, fregadero"},
    {"en": "Hot water tap", "es": "Llave de agua caliente"},
    {"en": "Cold water tap", "es": "Llave de agua fría"},
    {"en": "Lotion", "es": "Loción"},
    {"en": "Shaver", "es": "Maquinilla de afeitar"},
    {"en": "Toilet paper", "es": "Papel higiénico"},
    {"en": "Toothpaste", "es": "Pasta de diente"},
    {"en": "Comb", "es": "Peine"},
    {"en": "Shelf", "es": "Repisa"},
    {"en": "Bath salts", "es": "Sales de baño"},
    {"en": "Bathroom stool", "es": "Taburete"},
    {"en": "Towel", "es": "Toallas"},
    {"en": "Bath towels", "es": "Toallas para baño"},
    {"en": "Ornaments", "es": "Adornos"},

]


async def seed_page_26():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 26)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=26,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 26"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 26 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 26 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 26")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_26())
