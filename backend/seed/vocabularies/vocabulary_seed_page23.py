from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Undeclared", "es": "Indeclarada"},
    {"en": "Sovereignty", "es": "Soberanía"},
    {"en": "Pickle", "es": "Encurtido"},
    {"en": "Potato chips", "es": "Papitas fritas"},
    {"en": "Tortilla chips", "es": "Frito de tortillas, nachos"},
    {"en": "Popcorn", "es": "Palomita de maíz"},
    {"en": "Pretzel", "es": "Galleta salada"},
    {"en": "Peanuts", "es": "Maní"},
    {"en": "Candy bar", "es": "Barra de caramelo"},
    {"en": "Chewing gum", "es": "Chicle"},
    {"en": "Milk shake", "es": "Leche malteada"},
    {"en": "Soft drink", "es": "Soda, gaseosa"},
    {"en": "Straw", "es": "Pajilla"},
    {"en": "Paper napking", "es": "Servilleta de papel"},
    {"en": "Paper plate", "es": "Plato de cartón"},
    {"en": "Hot dog", "es": "Perro caliente"},
    {"en": "French fries", "es": "Papas francesas"},
    {"en": "Cutlet", "es": "Chuleta"},
    {"en": "Vermicelli soup", "es": "Sopa de fideos"},
    {"en": "Donut", "es": "Buñuelo, donas"},
    {"en": "Onion rings", "es": "Anillos de cebolla"},
    {"en": "Chicken broth", "es": "Caldo de pollo"},
    {"en": "Vegetable soup", "es": "Sopa de legumbres"},
    {"en": "Pea soup", "es": "Caldo de guisantes"},
    {"en": "Tomato consumme", "es": "Caldo de tomate"},
    {"en": "Rice soup", "es": "Sopa de arroz"},
    {"en": "Macaroni soup", "es": "Sopa de macarrones"},
    {"en": "Clamboullion", "es": "Caldo de mariscos"},
    {"en": "Baked chicken", "es": "Pollo cocido al horno"},
    {"en": "Chicken pie", "es": "Pastel de pollo"},
    {"en": "Veal roasted", "es": "Costillas asadas de ternera"},
    {"en": "Pig's feet", "es": "Patas de cerdo"},
    {"en": "Beef with tomato sauce", "es": "Carne de res con salsa de tomate"},
    {"en": "Sauce", "es": "Salsa"},
    {"en": "Lamb", "es": "Carne de cerdo"},
    {"en": "Scrambled eggs", "es": "Huevos revueltos"},
    {"en": "Boiled eggs", "es": "Huevos pasados por agua"},
    {"en": "Fried eggs", "es": "Huevos fritos"},
    {"en": "Fried eggs with tomato sauce", "es": "Huevos estrellados con salsa de tomate"},
    {"en": "Rice and chicken", "es": "Arroz con pollo"},
    {"en": "Pork", "es": "Puerco"},
    {"en": "Beef steak with potato", "es": "Bistec con papas"},
    {"en": "Broiled chicken", "es": "Pollo asado"},
    {"en": "Porky", "es": "Gordo(a)"},
    {"en": "Combo", "es": "Conjunto"},
    {"en": "Shrimp", "es": "Camarón"},
    {"en": "Fried tongue", "es": "Lengua frita"},
    {"en": "Sardines", "es": "Sardina"},
    {"en": "Salmon", "es": "Salmon"},
    {"en": "Salad", "es": "Ensalada"},
    {"en": "Lobster", "es": "Langosta"},
    {"en": "Cold dishes", "es": "Platos fríos"},
    {"en": "Abject", "es": "Abyecto, covardía"},
    {"en": "Poverty", "es": "Pobreza, indigencia"},
    {"en": "Long ago", "es": "Hace mucho tiempo"},
    {"en": "Hinterland", "es": "Interior del país"},
    {"en": "Hot dishes", "es": "Platos calientes"},
    {"en": "Sausage", "es": "Chorizo, salchicha"},
    {"en": "Pepper", "es": "Chile"},
    {"en": "Black pepper", "es": "Pimienta negra"},
    {"en": "Avocado", "es": "Aguacate"},
    {"en": "Sliced tomatoes", "es": "Tomates rebanados"},
    {"en": "Mushroom", "es": "Hongos, champiñón"},
    {"en": "Boiled potatoes", "es": "Papas hervidas"},
    {"en": "Fried potatoes", "es": "Papas fritas"},
    {"en": "Tomato sauce", "es": "Salsa de tomate"},
    {"en": "Biscuit", "es": "Biscocho"},
    {"en": "Doughnuts", "es": "Bolillos, rosquillas"},
    {"en": "Muffin", "es": "Panecillos"},
    {"en": "Cracker", "es": "Galletas saladas"},
    {"en": "Sauce boat", "es": "Salsera"},
    {"en": "French rolls", "es": "Pan francés"},
    {"en": "Lid or cover", "es": "Tapa de olla"},
    {"en": "Pot", "es": "Olla"},
    {"en": "Friying pan", "es": "Cazuela para freír"},
    {"en": "Pan", "es": "Cazuela"},
    {"en": "Skillet", "es": "Sartén, cacerola"},
    {"en": "Handle", "es": "Mango"},
    {"en": "Roaster", "es": "Asador"},
    {"en": "Cookie sheet", "es": "Molde para hacer galletas"},
    {"en": "Rolling pin", "es": "Moledor, rodillo"},
    {"en": "Measuring cup", "es": "Taza para medir"},
    {"en": "Coffee maker", "es": "Cafetera"},
    {"en": "Cofee pot", "es": "Cafetera"},
    {"en": "Microwave oven", "es": "Horno microondas"},
    {"en": "Toaster oven", "es": "Horno tostadora"},
    {"en": "Graceful", "es": "Gentil"},
    {"en": "Electric mixer", "es": "Batidora eléctrica"},
    {"en": "Blender", "es": "Licuadora"},
    {"en": "Ladle", "es": "Cucharon"},
    {"en": "Hand beater", "es": "Batidor de huevos manual"},
    {"en": "Egg beater", "es": "Batidor de huevos"},
    {"en": "Strainer", "es": "Colador"},
    {"en": "Grater", "es": "Rallador"},
    {"en": "Whisk", "es": "Escobilla, batidos"},
    {"en": "Measuring spoon", "es": "Cuchara para medir"},
    {"en": "Bottle opener", "es": "Abridor"},
    {"en": "Peeler", "es": "Pelador de papas"},

]


async def seed_page_23():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 23)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=23,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 23"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 23 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 23 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 23")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_23())
