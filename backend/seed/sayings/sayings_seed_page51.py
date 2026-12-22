from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying

# La lista solo trae saying y meaning, por eso example queda vacío.
saying_data = [
    {"saying": "At your service", "meaning": "A sus ordenes", "example": "Whenever you need help moving the furniture, I am at your service."},
    {"saying": "Clothes don't make the man", "meaning": "Aunque la mona se vista de seda mona se queda", "example": "The wealthy investor wore old jeans and a plain shirt, proving that clothes don't make the man."},
    {"saying": "(to) look for knots in a bulrush", "meaning": "Buscarle tres pies al gato", "example": "There is nothing wrong with his report, so stop looking for knots in a bulrush."},
    {"saying": "(to) the letter / thoroughly", "meaning": "Al pie de la letra", "example": "She followed every step of the recipe to the letter, and the cake turned out perfect."},
    {"saying": "Better bend than break", "meaning": "Mas vale rodear que rodar", "example": "Rather than risk losing the client over a small fee, the agency decided that better bend than break."},
    {"saying": "Heads or tails", "meaning": "Cara o sol", "example": "Let's flip a coin, heads or tails, to decide who pays for dinner."},
    {"saying": "Goose flesh", "meaning": "Carne de gallina", "example": "The ghost story was so creepy that I got goose flesh all over my arms."},
    {"saying": "(to) pass the buck or (to) shift responsibility", "meaning": "Caerle el muerto", "example": "When the project failed, the manager tried to pass the buck to his assistant."},
    {"saying": "Seeing is believing", "meaning": "Ver para creer", "example": "After hearing rumors about the desert bloom, I finally visited it myself because seeing is believing."},
    {"saying": "As you make your bed, so you must lie in it", "meaning": "Con la vara que mides así serás medido", "example": "You spent all your savings on that risky bet, and as you make your bed, so you must lie in it."},
    {"saying": "Mum's the word", "meaning": "Mide tus palabras", "example": "We haven't announced the engagement yet, so remember: mum's the word."},
    {"saying": "(to) be caught in the act", "meaning": "Con las manos en la masa", "example": "The cat was caught in the act just as it reached into the fish bowl."},
    {"saying": "Whither thou guest ... i love cottage", "meaning": "Más vale atole con risas que chocolate con lágrimas", "example": "She chose a simple cottage full of laughter over a mansion of tears, whispering, 'Whither thou guest ... i love cottage.'"},
    {"saying": "According to cocker", "meaning": "Como dios manda", "example": "The builder finished the framing according to cocker, with every joint square and true."},
    {"saying": "Come hell or high water", "meaning": "Contra viento y marea", "example": "Come hell or high water, she promised to finish the marathon."},
    {"saying": "(to) think something over", "meaning": "Consultar con la almohada", "example": "Give me until tomorrow to think something over before I give you my answer."},
    {"saying": "(to) be rumored", "meaning": "Regar la bola", "example": "It is rumored that the factory will close next year."},
    {"saying": "(to) cost a mint", "meaning": "Costar un ojo de la cara", "example": "That designer handbag must have cost a mint."},
    {"saying": "(to) bring a stiff price", "meaning": "Costar un ojo de la cara", "example": "The rare painting brought a stiff price at the auction."},
    {"saying": "(to) remain indifferent", "meaning": "Cruzarse de brazo", "example": "He remained indifferent while the others panicked."},
    {"saying": "(to) set the fox to get the geese", "meaning": "Ponerle el queso al raton", "example": "The farmer set the fox to get the geese and lost his whole flock overnight."},
    {"saying": "A man is known by the company he keeps", "meaning": "Dime con quien andas y te dire quien eres", "example": "After he started hanging out with troublemakers, everyone agreed that a man is known by the company he keeps."},
    {"saying": "God willing or i hope so", "meaning": "Dios mediante", "example": "God willing, we will finish the renovations before the holidays."},
    {"saying": "(to) go all out", "meaning": "Tirar la casa por la venta", "example": "They went all out decorating the hall for the wedding."},
    {"saying": "(to) swear a blue streak", "meaning": "Hechar sapos y culebra", "example": "When the hammer hit his thumb, he swore a blue streak."},
]


async def seed_page_51():
    async with SessionLocal() as session:
        try:
            stmt = select(Page).where(Page.page_number == 51)
            result = await session.execute(stmt)
            page = result.scalar_one_or_none()

            if not page:
                page = Page(
                    page_number=51,
                    module_type="sayings",
                    subtitle="Sayings"
                )
                session.add(page)
                await session.flush()
                print(f"Created new Page with ID: {page.id}")
            else:
                print(f"Page 51 already exists with ID: {page.id}")

            existing_stmt = select(Saying).where(Saying.pages_id == page.id)
            existing_result = await session.execute(existing_stmt)
            existing_sayings = existing_result.scalars().all()

            if existing_sayings:
                print(f"Page 51 already has {len(existing_sayings)} sayings. Skipping...")
                print("If you want to re-seed, delete existing records first.")
                return

            for item in saying_data:
                saying = Saying(
                    pages_id=page.id,
                    page_number=page.page_number,
                    saying=item["saying"],
                    meaning=item["meaning"],
                    example=item["example"]
                )
                session.add(saying)

            await session.commit()
            print(f"Successfully added {len(saying_data)} sayings to Page 51")

        except Exception as e:
            await session.rollback()
            print(f"Error during seeding: {e}")
            raise


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_page_51())
