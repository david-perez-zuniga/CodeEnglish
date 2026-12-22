from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Lord", "es": "Dios, nuestro señor"},
    {"en": "Civil war", "es": "Guerra civil"},
    {"en": "Abraham lincoln", "es": "Presidente americano"},
    {"en": "Custom", "es": "Costumbre, personalizado"},
    {"en": "Feast", "es": "Fiesta"},
    {"en": "Christmas day", "es": "Día de navidad"},
    {"en": "New year's day", "es": "Día de año nuevo"},
    {"en": "The fourth of july", "es": "Día de la independencia"},
    {"en": "Labor day", "es": "Día del trabajo"},
    {"en": "Decoration day", "es": "Día de los militares caídos"},
    {"en": "Brand", "es": "Marca"},
    {"en": "Rarely", "es": "Raramente"},
    {"en": "Regardless", "es": "A pesar de"},
    {"en": "Model", "es": "Modelo"},
    {"en": "On display", "es": "En exhibición"},
    {"en": "Screen", "es": "Pantalla"},
    {"en": "Size", "es": "Tamaño"},
    {"en": "Average", "es": "Promedio"},
    {"en": "Knob", "es": "Botón, tirador (de puerta)"},
    {"en": "On time", "es": "Al crédito, a la hora exacta"},
    {"en": "Down payment", "es": "Prima"},
    {"en": "Monthly payments", "es": "Pago de cada mes"},
    {"en": "Remainder", "es": "Restante"},
    {"en": "Refrigerator", "es": "Refrigerador"},
    {"en": "Toaster", "es": "Tostador"},
    {"en": "Iron", "es": "Plancha"},
    {"en": "Vacuum cleaner", "es": "Aspiradora"},
    {"en": "Appliances", "es": "Electrodomésticos"},
    {"en": "(to) shave", "es": "Afeitar"},
    {"en": "(to) shampoo", "es": "Lavarse el cabello"},
    {"en": "(to) kid", "es": "Bromear, chocotear"},
    {"en": "Barber", "es": "Barbero"},
    {"en": "Hair cut", "es": "Corte de pelo"},
    {"en": "Clippers", "es": "Tijeras"},
    {"en": "Thin", "es": "Delgado"},
    {"en": "Bald", "es": "Calvo, escueto"},
    {"en": "Dandruff", "es": "Caspa"},
    {"en": "Sun lamp", "es": "Tratamiento para"},
    {"en": "Treatment", "es": "Broncear la piel"},
    {"en": "Barber shop", "es": "Barbería"},
    {"en": "(to) boil", "es": "Hervir y cocer"},
    {"en": "(to) boil up", "es": "Hervir"},
    {"en": "(to) boil down", "es": "Reducir, condensar"},
    {"en": "(to) fry", "es": "Freír"},
    {"en": "(to) roast", "es": "Asar"},
    {"en": "Snack", "es": "Bocadillo"},
    {"en": "Snack bar", "es": "Cafetería"},
    {"en": "Roast beef", "es": "Carne de vaca asada"},
    {"en": "Wise", "es": "Sabio, juicioso"},
    {"en": "Mustard", "es": "Mostaza"},
    {"en": "Ketchup", "es": "Salsa de tomate"},
    {"en": "Relish", "es": "Pepino rallado"},
    {"en": "Christian world", "es": "Mundo cristiano"},
    {"en": "(to) achieve", "es": "Lograr, llevar a cabo"},
    {"en": "(to) relieve", "es": "Auxiliar, aliviar"},
    {"en": "(to) regard", "es": "Ver, observar"},
    {"en": "Beneficial", "es": "Provechoso"},
    {"en": "Bodily training", "es": "Entrenamiento corporal"},
    {"en": "Bible", "es": "Biblia"},
    {"en": "Youngsters", "es": "Jovencitos"},
    {"en": "Obesity", "es": "Obesidad"},
    {"en": "Cholesterol", "es": "Colesterol"},
    {"en": "Aerobic", "es": "Aeróbico"},
    {"en": "Sedentary", "es": "Inactivo"},
    {"en": "Fatigue", "es": "Fatiga"},
    {"en": "Interestingly", "es": "Interesantemente"},
    {"en": "Adulthood", "es": "Edad adulta"},
    {"en": "Likely", "es": "Prometedor, probablemente"},
    {"en": "Discipline", "es": "Disciplina"},
    {"en": "Youth", "es": "Joven, juventud"},
    {"en": "Lifelong", "es": "De toda la vida"},
    {"en": "Leadership", "es": "Dirección, mando"},
    {"en": "Failure", "es": "Fracaso"},
    {"en": "Courage", "es": "Valor, coraje"},
    {"en": "Mastery", "es": "Maestría"},
    {"en": "(to) lead", "es": "Conducir, guiar."},
    {"en": "(to) prove", "es": "Probar, demostrar"},
    {"en": "(to) undertake", "es": "Emprender, acometer"},
    {"en": "(to) improve", "es": "Mejorar, desarrollar"},
    {"en": "(to) provide", "es": "Proveer, abastecer"},
    {"en": "(to) wage", "es": "Emprender, sostener"},
    {"en": "(to) take up", "es": "Ocupar, acabar"},
    {"en": "(to) stay", "es": "Sostener, resistir"},
    {"en": "(to) strive", "es": "Esforzarse, forcejear"},
    {"en": "Policy", "es": "Política, línea de conducta"},
    {"en": "Religious", "es": "Religioso, piadoso"},
    {"en": "Worship", "es": "Culto, adoración"},
    {"en": "Increasingly", "es": "Crecientemente"},
    {"en": "Joint", "es": "Coyuntura, junta"},
    {"en": "Peasant", "es": "Labriego, campesino"},
    {"en": "Campaign", "es": "Campaña"},
    {"en": "Wide", "es": "Ancho, amplio"},
    {"en": "Resolutely", "es": "Resueltamente"},
    {"en": "Leader", "es": "Conductor, guía"},
    {"en": "Bishop", "es": "Obispo"},
    {"en": "Refugees", "es": "Refugiados, asilados"},
    {"en": "Fried chicken", "es": "Pollo frito"},

]


async def seed_page_22():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 22)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=22,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 22"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 22 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 22 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 22")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_22())
