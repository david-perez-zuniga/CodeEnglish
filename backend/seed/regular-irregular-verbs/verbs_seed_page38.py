from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Verbs import Verb

verb_data = [
    {"base_form": "Abide", "meaning": "Habitar, morar", "present": "Abide/s", "simple_past": "Abode", "present_part": "Abiding", "past_part": "Abode"},
    {"base_form": "Arise", "meaning": "Levantarse", "present": "Arise/s", "simple_past": "Arose", "present_part": "Arising", "past_part": "Arisen"},
    {"base_form": "Awake", "meaning": "Despertarse", "present": "Awake/s", "simple_past": "Awoke", "present_part": "Awaking", "past_part": "Awoke"},
    {"base_form": "Bear", "meaning": "Dar a luz", "present": "Bear/s", "simple_past": "Bore", "present_part": "Bearing", "past_part": "Born"},
    {"base_form": "Beat", "meaning": "Pegar o batir", "present": "Beat/s", "simple_past": "Beat", "present_part": "Beating", "past_part": "Beaten"},
    {"base_form": "Beget", "meaning": "Engendrar, procesar", "present": "Beget/s", "simple_past": "Begot", "present_part": "Begetting", "past_part": "Begotten"},
    {"base_form": "Behold", "meaning": "Contemplar", "present": "Behold/s", "simple_past": "Beheld", "present_part": "Beholding", "past_part": "Beheld"},
    {"base_form": "Bend", "meaning": "Doblar", "present": "Bend/s", "simple_past": "Bent", "present_part": "Bending", "past_part": "Bent"},
    {"base_form": "Bereave", "meaning": "Privar", "present": "Bereave/s", "simple_past": "Bereft", "present_part": "Bereaving", "past_part": "Bereft"},
    {"base_form": "Beseech", "meaning": "Suplicar", "present": "Beseech/es", "simple_past": "Besought", "present_part": "Beseeching", "past_part": "Besought"},
    {"base_form": "Beset", "meaning": "Acosar", "present": "Beset/s", "simple_past": "Beset", "present_part": "Besetting", "past_part": "Beset"},
    {"base_form": "Bet", "meaning": "Apostar", "present": "Bet/s", "simple_past": "Bet", "present_part": "Betting", "past_part": "Bet"},
    {"base_form": "Bid", "meaning": "Ofrecer, rogar", "present": "Bid/s", "simple_past": "Bid", "present_part": "Biding", "past_part": "Bid"},
    {"base_form": "Bind", "meaning": "Atar", "present": "Bind/s", "simple_past": "Bound", "present_part": "Binding", "past_part": "Bound"},
    {"base_form": "Bite", "meaning": "Morder", "present": "Bite/s", "simple_past": "Bit", "present_part": "Bitting", "past_part": "Bitten"},
    {"base_form": "Bleed", "meaning": "Sangrar", "present": "Bleed/s", "simple_past": "Bled", "present_part": "Bleeding", "past_part": "Bled"},
    {"base_form": "Breed", "meaning": "Criar", "present": "Breed/s", "simple_past": "Bred", "present_part": "Breeding", "past_part": "Bred"},
    {"base_form": "Blend", "meaning": "Licuar", "present": "Blend/s", "simple_past": "Blent", "present_part": "Blending", "past_part": "Blent"},
    {"base_form": "Broadcast", "meaning": "Difundir", "present": "Broadcast/s", "simple_past": "Broadcast", "present_part": "Broadcasting", "past_part": "Broadcast"},
    {"base_form": "Burn", "meaning": "Quemar", "present": "Burn/s", "simple_past": "Burnt", "present_part": "Burning", "past_part": "Burnt"},
    {"base_form": "Burst", "meaning": "Reventar", "present": "Burst/s", "simple_past": "Burst", "present_part": "Bursting", "past_part": "Burst"},
    {"base_form": "Cast", "meaning": "Tirar", "present": "Cast/s", "simple_past": "Cast", "present_part": "Casting", "past_part": "Cast"},
    {"base_form": "Chide", "meaning": "Reprender", "present": "Chide/s", "simple_past": "Chid", "present_part": "Chiding", "past_part": "Chidden"},
    {"base_form": "Cleave", "meaning": "Partir", "present": "Cleave/s", "simple_past": "Cleft", "present_part": "Cleaving", "past_part": "Cleft"},
    {"base_form": "Cling", "meaning": "Agarrarse", "present": "Cling/s", "simple_past": "Clung", "present_part": "Clinging", "past_part": "Clung"},
    {"base_form": "Kneel", "meaning": "Arrodillarse", "present": "Kneel/s", "simple_past": "Knelt", "present_part": "Kneeling", "past_part": "Knelt"},
    {"base_form": "Knit", "meaning": "Hacer puntos", "present": "Knit/s", "simple_past": "Knit", "present_part": "Knitting", "past_part": "Knit"},
    {"base_form": "Lean", "meaning": "Inclinarse", "present": "Lean/s", "simple_past": "Leant", "present_part": "Leaning", "past_part": "Leant"},
    {"base_form": "Leap", "meaning": "Saltar", "present": "Leap/s", "simple_past": "Leapt", "present_part": "Leaping", "past_part": "Leapt"},
    {"base_form": "Spill", "meaning": "Derramar", "present": "Spill/s", "simple_past": "Spilt", "present_part": "Spilling", "past_part": "Spilt"},
    {"base_form": "Spit", "meaning": "Escupir", "present": "Spit/s", "simple_past": "Spat", "present_part": "Spitting", "past_part": "Spat"},
    {"base_form": "Spin", "meaning": "Girar", "present": "Spin/s", "simple_past": "Spun", "present_part": "Spinning", "past_part": "Spun"},

]


async def seed_page_38():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 38)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=38,
                    module_type="verbs",
                    subtitle="Irregular Verbs"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 38 already exists with ID: {page.id}")

            existing_stmt = select(Verb).where(Verb.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_verbs = existing_result.scalars().all()

            if existing_verbs:
                print(f"Page 38 already has {len(existing_verbs)} verbs. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in verb_data:
                verb = Verb(
                    pages_id=page.id,
                    page_number=page.page_number,
                    base_form=item["base_form"],
                    meaning=item["meaning"],
                    present=item["present"],
                    simple_past=item["simple_past"],
                    present_part=item["present_part"],
                    past_part=item["past_part"]
                )
                session.add(verb)

            await session.commit()
            print(f"Successfully added {len(verb_data)} verbs to Page 38")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_38())
