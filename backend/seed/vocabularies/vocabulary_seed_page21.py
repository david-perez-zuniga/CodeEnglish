from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "(to) interview", "es": "Entrevistar"},
    {"en": "(to) apply", "es": "Aplicar"},
    {"en": "(to) require", "es": "Requerir"},
    {"en": "(to) amaze", "es": "Sorprender"},
    {"en": "(to) be handy", "es": "Ser útil"},
    {"en": "(to) impress", "es": "Impresionar"},
    {"en": "(to) laugh", "es": "Reír (se)"},
    {"en": "Personnel", "es": "Personal"},
    {"en": "Manager", "es": "Gerente"},
    {"en": "Qualification", "es": "Calificación"},
    {"en": "Necking", "es": "Besuqueo, caricias"},
    {"en": "Newspaper", "es": "Periódico"},
    {"en": "Necklet", "es": "Gargantilla"},
    {"en": "Typewriter", "es": "Maquina de escribir"},
    {"en": "Expenses", "es": "Gastos"},
    {"en": "Remainder", "es": "Restantes"},
    {"en": "Employers", "es": "Empleadores"},
    {"en": "Minister", "es": "Pastor o cura"},
    {"en": "Conduct", "es": "Conducta"},
    {"en": "Pleasure", "es": "Placer"},
    {"en": "(to) chop up", "es": "Tajar"},
    {"en": "Alike", "es": "Semejantes"},
    {"en": "Lunch", "es": "Almuerzo"},
    {"en": "Counter", "es": "Mostrador"},
    {"en": "Busy", "es": "Ocupado"},
    {"en": "Sandwich", "es": "Emparedado"},
    {"en": "Ham", "es": "Jamón"},
    {"en": "Cheese", "es": "Queso"},
    {"en": "Bacon", "es": "Tocino"},
    {"en": "Tuna fish", "es": "Atún"},
    {"en": "Cream cheese", "es": "Queso de crema"},
    {"en": "Olive", "es": "Aceituna"},
    {"en": "Rye", "es": "Centeno"},
    {"en": "(to) land", "es": "Aterrizar"},
    {"en": "(to) take off", "es": "Alzar vuelo"},
    {"en": "(to) fasten", "es": "Amarrarse el cinturón"},
    {"en": "(to) smoke", "es": "Fumar"},
    {"en": "(to) injure", "es": "Lastimar"},
    {"en": "(to) dip", "es": "Sumergir, mojar"},
    {"en": "(to) swallow", "es": "Tragar, engullir"},
    {"en": "(to) die", "es": "Morir, fallecer"},
    {"en": "Trip", "es": "Viajar"},
    {"en": "Loudspeaker", "es": "Alto parlante"},
    {"en": "Flight", "es": "Vuelo"},
    {"en": "Gate", "es": "Puerta"},
    {"en": "Choice", "es": "Escogencia"},
    {"en": "Ill at ease", "es": "Nervioso"},
    {"en": "Passport", "es": "Pasaporte"},
    {"en": "Seats", "es": "Asientos"},
    {"en": "Hostess", "es": "Anfitriona"},
    {"en": "Seat belt", "es": "Cinturón"},
    {"en": "Noise", "es": "Ruido"},
    {"en": "Thrilling", "es": "Excitante, sensacional"},
    {"en": "Safe and sound", "es": "Sano y salvo"},
    {"en": "Air pocket", "es": "Bolsa de aire"},
    {"en": "Pilot", "es": "Piloto"},
    {"en": "(to) compete", "es": "Competir"},
    {"en": "(to) wave", "es": "Agitar, hacer señas"},
    {"en": "(to) score", "es": "Anotar"},
    {"en": "Team", "es": "Equipo"},
    {"en": "Pennant", "es": "Banderín, estandarte"},
    {"en": "Band", "es": "Banda"},
    {"en": "Bench", "es": "Banca"},
    {"en": "Kick off", "es": "Saque inicial"},
    {"en": "Goal line", "es": "Línea de meta"},
    {"en": "Tackler", "es": "Agarrador"},
    {"en": "Teammate", "es": "Compañero de juego"},
    {"en": "Deep", "es": "Profundo"},
    {"en": "Rough", "es": "Duro, tosco"},
    {"en": "Television set", "es": "Aparato de televisión"},
    {"en": "Salesman", "es": "Vendedor"},
    {"en": "Humble", "es": "Sencillo, humilde"},
    {"en": "Make", "es": "Marca"},
    {"en": "Mayonnaise", "es": "Mayonesa"},
    {"en": "Harbour", "es": "Puerto"},
    {"en": "Wisdom", "es": "Sabiduría"},
    {"en": "Soup", "es": "Sopa"},
    {"en": "Veal", "es": "Ternero"},
    {"en": "Cutlet", "es": "Rodaja, chuleta"},
    {"en": "Hamburg", "es": "Carne molida, hamburgo"},
    {"en": "Frankfurter", "es": "Salchicha de cerdo"},
    {"en": "Liver pate", "es": "Pate de hígado"},
    {"en": "Gravy", "es": "Salsa"},
    {"en": "String beans", "es": "Frijoles verdes"},
    {"en": "Cole slaw", "es": "Repollo con mayonesa"},
    {"en": "Orange juice", "es": "Jugo de naranjas"},
    {"en": "Fried eggs", "es": "Huevos fritos"},
    {"en": "Appetite", "es": "Apetito"},
    {"en": "Toast", "es": "Tostada"},
    {"en": "Marmalade", "es": "Mermelada"},
    {"en": "Turned over eggs", "es": "Huevos volteados"},
    {"en": "Sunny side up", "es": "Huevos enteros"},
    {"en": "Scrambled eggs", "es": "Huevos revueltos"},
    {"en": "Wistful", "es": "Pensativo"},
    {"en": "Malted milk", "es": "Leche malteada"},
    {"en": "Chicken", "es": "Pollo"},
    {"en": "Canned", "es": "Enlatada"},
    {"en": "Cook", "es": "Cocinero"},
    {"en": "Sauce", "es": "Salsa"},
    {"en": "Kidney bean", "es": "Frijol colorado"},
    {"en": "(to) set aside", "es": "Apartar"},
    {"en": "(to) suffer", "es": "Sufrir, padecer"},
    {"en": "Thanksgiving day", "es": "Día de acción de g."},
    {"en": "Wonderful", "es": "Maravilloso"},
    {"en": "Pilgrim father", "es": "Padres peregrinos"},
    {"en": "Settler", "es": "Colonizador, poblador"},

]


async def seed_page_21():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 21)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=21,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 21"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 21 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 21 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 21")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_21())
