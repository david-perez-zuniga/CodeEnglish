from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Friendship", "es": "Amistad"},
    {"en": "Brotherly love", "es": "Amor fraternal"},
    {"en": "Engagement", "es": "Noviazgo"},
    {"en": "Of humble birth", "es": "De humilde cuna"},
    {"en": "Of noble birth", "es": "De noble alcurnia"},
    {"en": "Dynasty", "es": "Dinastía"},
    {"en": "Family", "es": "Familia"},
    {"en": "Fraternity", "es": "Fraternidad"},
    {"en": "Heir", "es": "Heredero"},
    {"en": "Uterine brother", "es": "Hermano de madre"},
    {"en": "Illegitimate child", "es": "Hijo ilegitimo"},
    {"en": "Eldest child", "es": "Hijo mayor"},
    {"en": "Only child", "es": "Hijo único"},
    {"en": "Lineage", "es": "Linaje"},
    {"en": "Better half", "es": "Media naranja"},
    {"en": "Single parent", "es": "Padre/madre soltero"},
    {"en": "Best man", "es": "Padrino de boda"},
    {"en": "Kinsmen by blood", "es": "Parientes consanguíneos"},
    {"en": "Engaged", "es": "Prometido"},
    {"en": "Succession", "es": "Sucesión"},
    {"en": "Family life", "es": "Vida familiar"},
    {"en": "Bridesmaid", "es": "Madrina de boda"},
    {"en": "Artery", "es": "Arteria"},
    {"en": "Joint", "es": "Articulación"},
    {"en": "Chin", "es": "Barbilla, mentón"},
    {"en": "Mouth", "es": "Boca"},
    {"en": "Arm", "es": "Brazo"},
    {"en": "Head", "es": "Cabeza"},
    {"en": "Hip", "es": "Cadera"},
    {"en": "Face", "es": "Cara"},
    {"en": "Eyebrow", "es": "Ceja"},
    {"en": "Brain", "es": "Cerebro"},
    {"en": "Waist", "es": "Cintura"},
    {"en": "Elbow", "es": "Codo"},
    {"en": "Heart", "es": "Corazón"},
    {"en": "Side", "es": "Costado"},
    {"en": "Rib", "es": "Costilla"},
    {"en": "Skull", "es": "Cráneo"},
    {"en": "Neck", "es": "Cuello"},
    {"en": "Body", "es": "Cuerpo"},
    {"en": "Finger", "es": "Dedo de la mano"},
    {"en": "Toe", "es": "Dedo del pie"},
    {"en": "Tooth/teeth", "es": "Diente/dientes"},
    {"en": "Gums", "es": "Encías"},
    {"en": "Back", "es": "Espaldas"},
    {"en": "Spine", "es": "Espina dorsal"},
    {"en": "Stomach", "es": "Estomago"},
    {"en": "Forehead", "es": "Frente"},
    {"en": "Genitals", "es": "Genitales"},
    {"en": "Liver", "es": "Hígado"},
    {"en": "Shoulder", "es": "Hombro"},
    {"en": "Bone", "es": "Hueso"},
    {"en": "Lip", "es": "Labio"},
    {"en": "Jaw", "es": "Mandíbula"},
    {"en": "Hand", "es": "Mano"},
    {"en": "Cheek", "es": "Mejilla"},
    {"en": "Limb", "es": "Miembro/extremidad"},
    {"en": "Wrist", "es": "Muñeca"},
    {"en": "Muscle", "es": "Musculo"},
    {"en": "Thigh", "es": "Muslo"},
    {"en": "Nose", "es": "Nariz"},
    {"en": "Nerve", "es": "Nervio"},
    {"en": "Knuckle", "es": "Nudillo"},
    {"en": "Eye", "es": "Ojo"},
    {"en": "Navel or umbilicus", "es": "Ombligo"},
    {"en": "Ears", "es": "Oreja"},
    {"en": "Calf", "es": "Pantorrilla"},
    {"en": "Eyelid", "es": "Parpado"},
    {"en": "Chest", "es": "Pecho"},
    {"en": "Hair", "es": "Pelo"},
    {"en": "Eyelash", "es": "Pestaña"},
    {"en": "Foot", "es": "Pie"},
    {"en": "Skin", "es": "Piel"},
    {"en": "Leg", "es": "Pierna"},
    {"en": "Lung", "es": "Pulmón"},
    {"en": "Fist", "es": "Puño"},
    {"en": "Kidneys", "es": "Riñones"},
    {"en": "Knee", "es": "Rodillas"},
    {"en": "Blood", "es": "Sangre"},
    {"en": "Heel", "es": "Talón"},
    {"en": "Ankle", "es": "Tobillo"},
    {"en": "Bottom", "es": "Trasero"},

]


async def seed_page_28():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 28)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=28,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 28"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 28 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 28 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 28")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_28())
