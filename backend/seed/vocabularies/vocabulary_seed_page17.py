from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Regulation", "es": "Regla, norma"},
    {"en": "Scotch tape", "es": "Cinta adhesiva"},
    {"en": "Cord", "es": "Cuerda"},
    {"en": "Joker", "es": "Bromista"},
    {"en": "Scale", "es": "Escama, escala"},
    {"en": "(to) greet", "es": "Dar la bienvenida"},
    {"en": "(to) can", "es": "Enlatar"},
    {"en": "(to) shred", "es": "Rapar (en pedacitos)"},
    {"en": "(to) bake", "es": "Hornear"},
    {"en": "Grocery store", "es": "Tienda de abarrotes"},
    {"en": "Grocer", "es": "Abarrotero, bodeguero"},
    {"en": "Eggs", "es": "Huevos"},
    {"en": "Loaf of bread", "es": "Molde de pan"},
    {"en": "Slice", "es": "Rodaja"},
    {"en": "Bread", "es": "Pan"},
    {"en": "Butter", "es": "Mantequilla"},
    {"en": "Sweet potato", "es": "Batata"},
    {"en": "Can", "es": "Lata"},
    {"en": "Peas", "es": "Guisantes"},
    {"en": "Corn", "es": "Maíz"},
    {"en": "Brand", "es": "Marca"},
    {"en": "Ripe", "es": "Maduro"},
    {"en": "Flour", "es": "Harina"},
    {"en": "Anyway", "es": "De cualquier manera"},
    {"en": "Unspoiled", "es": "Que no está estropeado"},
    {"en": "Company", "es": "Compañía, visitantes"},
    {"en": "Instead", "es": "En cambio, en su lugar"},
    {"en": "Living", "es": "Vida"},
    {"en": "Whipping cream", "es": "Crema batida"},
    {"en": "Confectioners' sugar", "es": "Azúcar para baño de queque"},
    {"en": "Cake", "es": "Queque"},
    {"en": "Vinegar", "es": "Vinagre"},
    {"en": "Cat sup", "es": "Salsa de tomate"},
    {"en": "Onion", "es": "Cebolla"},
    {"en": "Pepper", "es": "Pimienta"},
    {"en": "Spices", "es": "Especias"},
    {"en": "Toast", "es": "Tostada"},
    {"en": "(to) deposit", "es": "Depositar"},
    {"en": "(to) make out", "es": "Escribir, hacer"},
    {"en": "(to) enter", "es": "Registrar"},
    {"en": "(to) overdraw", "es": "Sobregirar"},
    {"en": "(to) reimburse", "es": "Reembolsar"},
    {"en": "(to) honor", "es": "Pagar un cheque"},
    {"en": "(to) hand", "es": "Entregar, dar"},
    {"en": "(to) accept", "es": "Aceptar"},
    {"en": "(to) put aside", "es": "Apartar"},
    {"en": "(to) wish", "es": "Desear"},
    {"en": "(to) assume", "es": "Asumir"},
    {"en": "Bank teller", "es": "Cajero de banco"},
    {"en": "Checking account", "es": "Cuenta de cheque / corriente"},
    {"en": "Savings account", "es": "Cuenta de ahorro"},
    {"en": "Slip", "es": "Hoja, minuta"},
    {"en": "Procedure", "es": "Procedimiento"},
    {"en": "Overdraft", "es": "Sobregiro"},
    {"en": "Shortage", "es": "Faltante, déficit"},
    {"en": "Angry", "es": "Enojado, bravo"},
    {"en": "Joint account", "es": "Cuenta con dos firmas"},
    {"en": "Signature", "es": "Firma"},
    {"en": "Loan", "es": "Préstamo"},
    {"en": "Traveler's check", "es": "Cheque de viajero"},
    {"en": "Credit card", "es": "Tarjeta de crédito"},
    {"en": "Initial", "es": "Inicial"},
    {"en": "Minimum", "es": "Mínimo"},
    {"en": "Interest", "es": "Interés"},
    {"en": "Notice", "es": "Notificación"},
    {"en": "Matter", "es": "Asunto"},
    {"en": "Stupid", "es": "Estúpido"},
    {"en": "Booklet", "es": "Folleto"},
    {"en": "(to) share", "es": "Compartir"},
    {"en": "(to) sell out", "es": "Agotarse"},
    {"en": "(to) state", "es": "Declarar"},
    {"en": "Theater", "es": "Teatro"},
    {"en": "Curtain", "es": "Cortina"},
    {"en": "The curtain goes up", "es": "Se levanta el telón"},
    {"en": "Seldom", "es": "Rara vez"},
    {"en": "Box office", "es": "Taquilla"},
    {"en": "Row", "es": "Fila, escándalo, bronce"},
    {"en": "Ticket taker", "es": "Portero"},
    {"en": "Usher", "es": "Acomodador"},
    {"en": "Bored to death", "es": "Aburrido totalmente"},
    {"en": "Gossip column", "es": "Columna de chismes"},
    {"en": "Dwarf", "es": "Enano"},
    {"en": "Ham", "es": "Jamón"},
    {"en": "Salt", "es": "Sal"},
    {"en": "Potato", "es": "Papa"},
    {"en": "Cabbage", "es": "Repollo"},
    {"en": "Lettuce", "es": "Lechuga"},
    {"en": "Garlic", "es": "Ajo"},
    {"en": "Radish", "es": "Rábano"},
    {"en": "Cucumber", "es": "Pepino"},
    {"en": "Carrot", "es": "Zanahoria"},
    {"en": "Spinach", "es": "Espinaca"},
    {"en": "Cauliflower", "es": "Coliflor"},
    {"en": "Celery", "es": "Apio"},
    {"en": "Beet", "es": "Remolacha"},
    {"en": "Beans", "es": "Frijoles"},
    {"en": "Lemons", "es": "Limones"},
    {"en": "Orange", "es": "Naranja"},
    {"en": "Cherry", "es": "Cereza"},

]


async def seed_page_17():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 17)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=17,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 17"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 17 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 17 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 17")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_17())
