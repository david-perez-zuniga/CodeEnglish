from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Supper", "es": "Cena"},
    {"en": "Restaurant", "es": "Restaurante"},
    {"en": "Menu", "es": "Menú"},
    {"en": "Hostess", "es": "Anfitriona, azafata"},
    {"en": "Waiter", "es": "Mesero"},
    {"en": "Customer", "es": "Cliente"},
    {"en": "Dish or plate", "es": "Plato"},
    {"en": "A la carte", "es": "Precio según el menú"},
    {"en": "(to) promise", "es": "Prometer"},
    {"en": "(to) slip on", "es": "Probarse"},
    {"en": "(to) take off", "es": "Quitarse (ropa)"},
    {"en": "Dressmaker", "es": "Modista"},
    {"en": "Foolishly", "es": "Tontamente"},
    {"en": "Material", "es": "Tela"},
    {"en": "Holiday", "es": "Día feriado"},
    {"en": "Season", "es": "Temporada"},
    {"en": "Minor", "es": "De menor importancia"},
    {"en": "Heavens", "es": "Cielos"},
    {"en": "Decent", "es": "Decente"},
    {"en": "Ready made", "es": "Hecho (ya hecho)"},
    {"en": "Waste", "es": "Desperdicio"},
    {"en": "No longer", "es": "Ya no"},
    {"en": "Ruined", "es": "Arruinado"},
    {"en": "Broad", "es": "Ancho"},
    {"en": "Hips", "es": "Caderas"},
    {"en": "Narrow", "es": "Estrecho, angosto"},
    {"en": "Stout", "es": "Corpulento"},
    {"en": "Illegal", "es": "Ilegal"},
    {"en": "Inmoral", "es": "Inmoral"},
    {"en": "Fattening", "es": "Que engorda"},
    {"en": "Tight", "es": "Apretado"},
    {"en": "Seams", "es": "Costuras, sutura"},
    {"en": "Neckline", "es": "Escote"},
    {"en": "Buttons", "es": "Botones"},
    {"en": "Hemline", "es": "Ruedo"},
    {"en": "Lovely", "es": "Hermoso, encantador"},
    {"en": "Embroidery", "es": "Bordado"},
    {"en": "Handmade", "es": "Hecho a mano"},
    {"en": "Sleeves", "es": "Mangas"},
    {"en": "(to) gain weight", "es": "Subir de peso"},
    {"en": "(to) put on", "es": "Ponerse"},
    {"en": "(to) fix", "es": "Arreglar"},
    {"en": "(to) mend", "es": "Arreglar, zurcido, zurcir"},
    {"en": "(to) pick up", "es": "Zurcir, recoger, levantar"},
    {"en": "(to) press", "es": "Planchar"},
    {"en": "(to) iron", "es": "Planchar"},
    {"en": "(to) owe", "es": "Deber"},
    {"en": "Shop", "es": "Tienda"},
    {"en": "Tailor", "es": "Sastre"},
    {"en": "Plenty", "es": "Abundancia"},
    {"en": "Sport jacket", "es": "Chaqueta deportiva"},
    {"en": "Country", "es": "País, compañía"},
    {"en": "Tear", "es": "Rotura, desgarrar"},
    {"en": "Nail", "es": "Clavo, garra"},
    {"en": "Trouser", "es": "Pantalones"},
    {"en": "Pants", "es": "Pantalones"},
    {"en": "Thread", "es": "Hilo, hebra, filete"},
    {"en": "Rip", "es": "Rotura"},
    {"en": "Size", "es": "Tamaño"},
    {"en": "Page", "es": "Página"},
    {"en": "Hungry", "es": "Hambriento"},
    {"en": "Appetizer", "es": "Aperitivo"},
    {"en": "Soup", "es": "Sopa"},
    {"en": "Salad", "es": "Ensalada"},
    {"en": "Dessert", "es": "Postre"},
    {"en": "Tea", "es": "Te"},
    {"en": "Coffee", "es": "Café"},
    {"en": "Beef", "es": "Carne de vaca"},
    {"en": "Dressing", "es": "Salsa"},
    {"en": "Specialties", "es": "Especialidades"},
    {"en": "Porter house", "es": "Lomo, filete de lomo"},
    {"en": "Tenderloin", "es": "Lomo"},
    {"en": "Tender", "es": "Suave"},
    {"en": "Lean", "es": "Sin gordura"},
    {"en": "French fries", "es": "Papas fritas"},
    {"en": "Rare", "es": "Crudo"},
    {"en": "Medium", "es": "Termino medio"},
    {"en": "Well done", "es": "Bien cocido"},
    {"en": "Clam", "es": "Almejas"},
    {"en": "Mushroom", "es": "Hongo"},
    {"en": "Underneath", "es": "Debajo"},
    {"en": "Pudding", "es": "Pudín"},
    {"en": "Cashier", "es": "Cajero (a)"},
    {"en": "(to) melt", "es": "Derretir"},
    {"en": "(to) shiver", "es": "Templar, tiritar"},
    {"en": "(to) come from", "es": "Venir de, procedencia"},
    {"en": "Mud", "es": "Lodo"},
    {"en": "Light", "es": "Leve"},
    {"en": "Barely", "es": "Poco"},
    {"en": "Thus", "es": "Por lo tanto"},
    {"en": "Hail", "es": "Granizo, grito, aclamar"},
    {"en": "Sidewalk", "es": "Acera"},
    {"en": "Unbearable", "es": "Inaguantable"},
    {"en": "Heat", "es": "Calor"},
    {"en": "(to) announce", "es": "Anunciar"},
    {"en": "Sewing", "es": "Costura, encuadernación"},
    {"en": "Slacks", "es": "Pantalones"},
    {"en": "Gabardine", "es": "Gabardina"},
    {"en": "Tweed", "es": "Paño de lana"},
    {"en": "Rack", "es": "Perchero"},
    {"en": "Wallet", "es": "Cartera"},
    {"en": "Cash", "es": "Efectivo"},
    {"en": "Germs", "es": "Microbios, gérmenes"},
    {"en": "Microbes", "es": "Microbios"},

]


async def seed_page_20():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 20)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=20,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 20"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 20 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 20 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 20")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_20())
