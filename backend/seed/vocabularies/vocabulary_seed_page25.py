from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Vocabulary import Vocabulary

vocabulary_data = [
    {"en": "Binder", "es": "Aglutinadora, carpeta"},
    {"en": "Surfacing", "es": "Emerger"},
    {"en": "Mesh", "es": "Malla, engrane"},
    {"en": "Span", "es": "Abarcar"},
    {"en": "Yield", "es": "Rendimiento"},
    {"en": "Naked", "es": "Descubierto, desnudo"},
    {"en": "Unchanging", "es": "Inmutable"},
    {"en": "Well-being", "es": "Bienestar"},
    {"en": "Husbandry", "es": "Agricultura, buen gobierno"},
    {"en": "Tissue", "es": "Tejido, pañuelo de papel"},
    {"en": "Dwelling", "es": "Morada"},
    {"en": "Pledge", "es": "Promesa"},
    {"en": "Mayfly", "es": "Efímera"},
    {"en": "(to) slump", "es": "Desplomarse"},
    {"en": "Scope", "es": "Ámbito, alcance"},
    {"en": "Chasm", "es": "Abismo, grieta"},
    {"en": "Ravines", "es": "Barrancos"},
    {"en": "Humankind", "es": "Genero humano"},
    {"en": "Thereafter", "es": "A partir de entonces"},
    {"en": "Unevenly", "es": "Desigualmente"},
    {"en": "Clusters", "es": "Agrupaciones"},
    {"en": "Patches", "es": "Parches"},
    {"en": "Nearby", "es": "Cercana"},
    {"en": "Entrepreneurs", "es": "Empresarios"},
    {"en": "Turnpike", "es": "Autopista de peaje"},
    {"en": "Plunge", "es": "Sambullirse"},
    {"en": "Unlike", "es": "Diferente, distinto"},
    {"en": "Flows", "es": "Flujo"},
    {"en": "Coil", "es": "Espiral"},
    {"en": "Warden", "es": "Guardianes"},
    {"en": "Terrain", "es": "Terreno"},
    {"en": "Rugged", "es": "Resistente, fuerte"},
    {"en": "Shipworm", "es": "Gusano de barco"},
    {"en": "(to) strain", "es": "Forzar"},
    {"en": "Ailment", "es": "Achaque, dolencia"},
    {"en": "Everglades", "es": "Región en florida"},
    {"en": "Rearing", "es": "Crianza"},
    {"en": "(to) fast", "es": "Ayunar"},
    {"en": "Fasting", "es": "Ayuno"},
    {"en": "Profit", "es": "Utilidad"},
    {"en": "(to) profit", "es": "Sacar ganancias"},
    {"en": "Rot", "es": "Putrefacción, decadencia"},
    {"en": "Streams", "es": "Arrollo"},
    {"en": "Sewage", "es": "Aguas residuales"},
    {"en": "Midday", "es": "Medio día"},
    {"en": "Pleas", "es": "Suplicas"},
    {"en": "Disposal", "es": "Disposición"},
    {"en": "(to) disposal", "es": "Predisponer"},
    {"en": "Accomplishment", "es": "Logros"},
    {"en": "Boarding house", "es": "Pensión"},
    {"en": "Wrinkle", "es": "Arruga"},
    {"en": "Endurance", "es": "Resistencia, aguante"},
    {"en": "(to) gather", "es": "Reunir, congraciarse, acopiar"},
    {"en": "(to) assess", "es": "Calcular, evaluar"},
    {"en": "Enforcement", "es": "Cumplimiento"},
    {"en": "Inquiries", "es": "Indagaciones"},
    {"en": "Warmth", "es": "Afecto, calor, efusión"},
    {"en": "Polls", "es": "Centro de votaciones"},
    {"en": "Chariot", "es": "Carro tirado por caballos"},
    {"en": "Burials", "es": "Entierros"},
    {"en": "Mounded", "es": "Montículo"},
    {"en": "Sturdy", "es": "Robusto, macizo"},
    {"en": "Outmoded", "es": "Anticuado"},
    {"en": "Shallow", "es": "Poco profundo"},
    {"en": "Wavelength", "es": "Longitud"},
    {"en": "(to) spawn", "es": "Desobar, engendrar"},
    {"en": "(to) withstand", "es": "Resistir"},
    {"en": "Approaches", "es": "Enfoques"},
    {"en": "Funding", "es": "Financiamiento"},
    {"en": "Endorsement", "es": "Aprobación"},
    {"en": "(to) endorse", "es": "Aprobar"},
    {"en": "Dock", "es": "Muelle"},
    {"en": "(to) overstate", "es": "Exagerar"},
    {"en": "Jellyfish", "es": "Medusa"},
    {"en": "Songbirds", "es": "Pájaro cantor"},
    {"en": "Wooden-hulled", "es": "Acabado de madera"},
    {"en": "Skyline", "es": "Horizonte"},
    {"en": "Speechless", "es": "Enmudecido de rabia"},
    {"en": "Star fish", "es": "Estrella de mar"},
    {"en": "(to) resemble", "es": "Asemejarse, parecerse"},
    {"en": "Easter", "es": "Pascua"},
    {"en": "Lent", "es": "Cuaresma"},
    {"en": "Load", "es": "Montón, carga"},
    {"en": "Comb", "es": "Peine, peineta"},
    {"en": "Goat", "es": "Cabra, macho cabrío"},
    {"en": "Cape", "es": "Capa, capote"},
    {"en": "Grain", "es": "Grano, cereales"},
    {"en": "Foam", "es": "Espuma"},
    {"en": "Cope", "es": "Capa pluvial"},
    {"en": "Groan", "es": "Gemido, lloriqueo"},
    {"en": "Soak", "es": "Borrachín, empapar, desplumar"},
    {"en": "Bait", "es": "Cebo, carnada"},
    {"en": "Gate", "es": "Verja, compuerta"},
    {"en": "Laid", "es": "Abatido, aquietado"},
    {"en": "Traits", "es": "Rasgos"},
    {"en": "Feces", "es": "Heces"},
    {"en": "Prick", "es": "Piquete"},
    {"en": "Breed", "es": "Raza"},
    {"en": "Pale", "es": "Pálido"},
    {"en": "Craft", "es": "Embarcación"},
    {"en": "Reet lamp", "es": "Faroles"},
    {"en": "Consulate", "es": "Consulado"},

]


async def seed_page_25():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 25)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=25,
                    module_type="vocabulary",
                    subtitle="Basic Vocabulary - Page 25"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 25 already exists with ID: {page.id}")

            existing_stmt = select(Vocabulary).where(Vocabulary.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_vocab = existing_result.scalars().all()

            if existing_vocab:
                print(f"Page 25 already has {len(existing_vocab)} vocabulary items. Skipping...")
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
            print(f"Successfully added {len(vocabulary_data)} vocabulary items to Page 25")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_25())
