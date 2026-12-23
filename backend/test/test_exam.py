from datetime import date

from conftest import TestingSessionLocal

from app.models.md_Countries import Country
from app.models.md_Pages import Page
from app.models.md_Sayings import Saying
from app.models.md_Synonyms import Synonym
from app.models.md_Users import User
from app.models.md_Verbs import Verb
from app.models.md_Vocabulary import Vocabulary
from app.services import exam, learning


async def _create_user(session, username="examuser1"):
    user = User(
        name="Exam",
        lastname="User",
        birth_date=date(2000, 1, 1),
        email=f"{username}@example.com",
        username=username,
        password_hash="pbkdf2_sha256$1$c2FsdA==$aGFzaA==",
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user.id


async def _seed_exam_data(session):
    """Crea páginas y palabras suficientes para todo el examen."""
    session.sync_session.expire_on_commit = False
    vocab_page = Page(page_number=1, module_type="vocabulary", subtitle="Vocabulary")
    reg_page = Page(page_number=32, module_type="verbs", subtitle="Regular Verbs")
    irr_page = Page(page_number=36, module_type="verbs", subtitle="Irregular Verbs")
    syn_page = Page(page_number=46, module_type="synonyms", subtitle="Synonyms")
    say_page = Page(page_number=51, module_type="sayings", subtitle="Sayings")
    cou_page = Page(page_number=56, module_type="countries", subtitle="Countries & Nationalities")
    session.add_all([vocab_page, reg_page, irr_page, syn_page, say_page, cou_page])
    await session.commit()

    vocab_ids = []
    for index in range(25):
        word = Vocabulary(pages_id=vocab_page.id, page_number=1, word=f"Word{index}", meaning=f"Palabra{index}")
        session.add(word)
        await session.commit()
        vocab_ids.append(word.id)

    regular_ids = []
    for index in range(6):
        verb = Verb(
            pages_id=reg_page.id,
            page_number=32,
            base_form=f"Work{index}",
            meaning=f"Trabajar{index}",
            present="",
            simple_past=f"Worked{index}",
            present_part="",
            past_part=f"Worked{index}",
        )
        session.add(verb)
        await session.commit()
        regular_ids.append(verb.id)

    angry_irregular_ids = []
    for index in range(6):
        verb = Verb(
            pages_id=irr_page.id,
            page_number=36,
            base_form=f"Go{index}" if index else "Be",
            meaning=f"Ser{index}",
            present="",
            simple_past=f"Went{index}" if index else "Was / were",
            present_part=f"Going{index}" if index else "Being",
            past_part=f"Gone{index}" if index else "Been",
        )
        session.add(verb)
        await session.commit()
        angry_irregular_ids.append(verb.id)

    for index in range(10):
        session.add(
            Synonym(
                pages_id=syn_page.id,
                page_number=46,
                word=f"WordSyn{index}",
                synonym=f"Synonym{index}" if index else "Overseas / internationally",
            )
        )
    for index in range(8):
        session.add(
            Saying(
                pages_id=say_page.id,
                page_number=51,
                saying=f"Saying {index}",
                meaning=f"Significado {index}",
                example=f"Example {index}",
            )
        )
    for index in range(8):
        session.add(
            Country(
                pages_id=cou_page.id,
                page_number=56,
                country=f"Country{index}",
                adjective=f"Nationality{index}",
                person=f"A person{index}",
            )
        )
    await session.commit()
    return {"vocab": vocab_ids, "regular": regular_ids, "irregular": angry_irregular_ids}


# Examen: 50 preguntas, reparto por módulo, 3 bloques y preguntas bien formadas
async def test_exam_blueprint_and_distribution():
    async with TestingSessionLocal() as session:
        user_id = await _create_user(session)
        await _seed_exam_data(session)

        result = await exam.build_exam(session, user_id)

    questions = result["questions"]
    assert result["total"] == 50
    assert result["pass_score"] == 40
    assert len(questions) == 50
    assert [question["number"] for question in questions] == list(range(1, 51))

    blocks = {block: [q for q in questions if q["block"] == block] for block in (1, 2, 3)}
    assert len(blocks[1]) == 20
    assert len(blocks[2]) == 15
    assert len(blocks[3]) == 15
    # Los bloques son consecutivos
    assert [q["number"] for q in blocks[1]] == list(range(1, 21))
    assert [q["number"] for q in blocks[2]] == list(range(21, 36))
    assert [q["number"] for q in blocks[3]] == list(range(36, 51))

    by_module: dict[str, int] = {}
    for question in questions:
        by_module[question["module"]] = by_module.get(question["module"], 0) + 1
    assert by_module == {
        "vocabulary": 20,
        "verbs": 10,
        "synonyms": 8,
        "sayings": 6,
        "countries": 6,
    }

    for question in questions:
        if question["kind"] == "multiple_choice":
            assert block_has_question(question, 1, 1)
            options = question["options"]
            assert len(options) == 4
            assert len(set(options)) == 4
            assert question["answers"][0] in options
            assert question["correct_display"] == question["answers"][0]
        elif question["kind"] in ("writing", "saying_meaning"):
            assert question["block"] == 2 or (question["kind"] == "saying_meaning" and question["block"] == 3)
            assert question["answers"]
            assert question["correct_display"]
        else:
            assert question["kind"] == "conjugation"
            assert question["block"] == 3
            keys = [field["key"] for field in question["fields"]]
            assert "simple_past" in keys and "past_part" in keys
            if "Irregular" in question["prompt_label"]:
                assert keys == ["base", "simple_past", "gerund", "past_part"]
            else:
                assert keys == ["simple_past", "past_part"]
            for field in question["fields"]:
                assert field["answers"]

    # Sin palabras repetidas en un mismo módulo
    for module in ("vocabulary", "synonyms", "countries", "sayings", "verbs"):
        prompts = [q["prompt"] for q in questions if q["module"] == module]
        assert len(prompts) == len(set(prompts))


def block_has_question(question, block, minimum_kind=True):
    return question["block"] == block and (not minimum_kind or question["kind"] == "multiple_choice")


# El examen prefiere las palabras que el usuario ya estudió
async def test_exam_prefers_studied_words():
    async with TestingSessionLocal() as session:
        user_id = await _create_user(session)
        ids = await _seed_exam_data(session)
        module = learning.get_module("vocabulary")

        studied_ids = ids["vocab"][:20]
        studied_prompts = set()
        for word_id in studied_ids:
            await learning.register_answer(session, module, word_id, "flashcard", True, user_id=user_id)
            word = await session.get(Vocabulary, word_id)
            studied_prompts.add(word.word)

        result = await exam.build_exam(session, user_id)

    vocab_questions = [q for q in result["questions"] if q["module"] == "vocabulary"]
    prompts = {q["prompt"] for q in vocab_questions}
    assert prompts == studied_prompts


# HTTP: el examen exige sesión y devuelve 50 preguntas
def test_exam_endpoint_requires_auth(client):
    assert client.get("/api/v1/exam").status_code == 401


# HTTP: el endpoint arma el examen completo con los datos cargados
def test_exam_endpoint_returns_exam(auth_client):
    page = auth_client.post(
        "/api/rt_pages/create_page",
        json={"page_number": 1, "module_type": "vocabulary", "subtitle": "Vocabulary"},
    ).json()
    for index in range(20):
        auth_client.post(
            "/api/rt_vocabularies/create_vocabulary",
            json={"pages_id": page["id"], "page_number": 1, "word": f"Word{index}", "meaning": f"Palabra{index}"},
        )

    regular_page = auth_client.post(
        "/api/rt_pages/create_page",
        json={"page_number": 32, "module_type": "verbs", "subtitle": "Regular Verbs"},
    ).json()
    irregular_page = auth_client.post(
        "/api/rt_pages/create_page",
        json={"page_number": 36, "module_type": "verbs", "subtitle": "Irregular Verbs"},
    ).json()
    for index in range(5):
        auth_client.post(
            "/api/rt_verbs/create_verb",
            json={
                "pages_id": regular_page["id"],
                "page_number": 32,
                "base_form": f"Work{index}",
                "meaning": f"Trabajar{index}",
                "present": "",
                "simple_past": f"Worked{index}",
                "present_part": "",
                "past_part": f"Worked{index}",
            },
        )
        auth_client.post(
            "/api/rt_verbs/create_verb",
            json={
                "pages_id": irregular_page["id"],
                "page_number": 36,
                "base_form": f"Go{index}",
                "meaning": f"Ser{index}",
                "present": "",
                "simple_past": f"Went{index}",
                "present_part": f"Going{index}",
                "past_part": f"Gone{index}",
            },
        )
    for index in range(8):
        auth_client.post(
            "/api/rt_synonyms/create_synonym",
            json={"pages_id": 1, "page_number": 46, "word": f"WordSyn{index}", "synonym": f"Synonym{index}"},
        )
    for index in range(6):
        auth_client.post(
            "/api/rt_sayings/create_saying",
            json={
                "pages_id": 1,
                "page_number": 51,
                "saying": f"Saying {index}",
                "meaning": f"Significado {index}",
                "example": f"Example {index}",
            },
        )
    for index in range(6):
        auth_client.post(
            "/api/rt_countries/create_country",
            json={
                "pages_id": 1,
                "page_number": 56,
                "country": f"Country{index}",
                "adjective": f"Nationality{index}",
                "person": f"A person{index}",
            },
        )

    response = auth_client.get("/api/v1/exam")
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] == 50
    assert payload["pass_score"] == 40
    assert len(payload["questions"]) == 50


# Palabras repetidas en el libro (misma etiqueta en dos páginas) no se repiten en el examen
async def test_exam_does_not_repeat_duplicate_word_labels(monkeypatch):
    async with TestingSessionLocal() as session:
        session.sync_session.expire_on_commit = False
        user_id = await _create_user(session, username="examdupuser")
        page = Page(page_number=56, module_type="countries", subtitle="Countries & Nationalities")
        session.add(page)
        await session.commit()
        session.sync_session.expire_on_commit = False
        for index, label in enumerate(
            ["Brazil", "Brazil", "Canada", "Chile", "China", "Colombia", "Cuba"]
        ):
            session.add(
                Country(
                    pages_id=page.id,
                    page_number=56,
                    country=label,
                    adjective=f"Adj{index}",
                    person=f"Person{index}",
                )
            )
        await session.commit()
        monkeypatch.setattr(exam.random, "shuffle", lambda _seq: None)

        result = await exam.build_exam(session, user_id)

    prompts = [q["prompt"] for q in result["questions"] if q["module"] == "countries"]
    assert len(prompts) == 6
    assert len(set(prompts)) == 6


# Verbos duplicados (Burn / Sit en dos páginas) tampoco se repiten
async def test_exam_does_not_repeat_duplicate_verbs(monkeypatch):
    async with TestingSessionLocal() as session:
        session.sync_session.expire_on_commit = False
        user_id = await _create_user(session, username="examdupverbs")
        page = Page(page_number=38, module_type="verbs", subtitle="Irregular Verbs")
        session.add(page)
        await session.commit()
        session.sync_session.expire_on_commit = False
        session.add_all(
            [
                Verb(
                    pages_id=page.id,
                    page_number=38,
                    base_form=base,
                    meaning=f"m-{base}",
                    present="",
                    simple_past="x",
                    present_part="xing",
                    past_part="x",
                )
                for base in ["Burn", "Burn", "Sit", "Sit", "Go", "Be"]
            ]
        )
        await session.commit()
        monkeypatch.setattr(exam.random, "shuffle", lambda _seq: None)

        result = await exam.build_exam(session, user_id)

    prompts = [q["prompt"] for q in result["questions"] if q["module"] == "verbs"]
    assert len(prompts) == len(set(prompts))
    assert len(prompts) == 4


# Verbos distintos con el mismo significado tampoco repiten el prompt (el prompt es el significado)
async def test_exam_does_not_repeat_prompts_for_distinct_verbs_with_same_meaning(monkeypatch):
    async with TestingSessionLocal() as session:
        session.sync_session.expire_on_commit = False
        user_id = await _create_user(session, username="examdupsame")
        page = Page(page_number=36, module_type="verbs", subtitle="Irregular Verbs")
        session.add(page)
        await session.commit()
        session.add_all(
            [
                Verb(
                    pages_id=page.id,
                    page_number=36,
                    base_form=base,
                    meaning=meaning,
                    present="",
                    simple_past="x",
                    present_part="xing",
                    past_part="x",
                )
                for base, meaning in [("Catch", "Agarrar"), ("Hold", "Agarrar")]
                + [(f"Verb{index}", f"Meaning{index}") for index in range(10)]
            ]
        )
        await session.commit()
        monkeypatch.setattr(exam.random, "shuffle", lambda _seq: None)

        result = await exam.build_exam(session, user_id)

    prompts = [q["prompt"] for q in result["questions"] if q["module"] == "verbs"]
    assert len(prompts) == 10
    assert len(set(prompts)) == 10
