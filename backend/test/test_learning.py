from datetime import UTC, date, datetime, timedelta

import pytest
from conftest import TestingSessionLocal
from sqlalchemy import select

from app.main import app
from app.models.md_Users import User
from app.models.md_UserWordProgress import UserWordProgress
from app.models.md_Vocabulary import Vocabulary
from app.services import learning

BASE_TIME = datetime(2026, 1, 1, 12, 0, tzinfo=UTC)


async def create_user(session, username="tester01", email=None):
    user = User(
        name="Tester",
        lastname="User",
        birth_date=date(2000, 1, 1),
        email=email or f"{username}@example.com",
        username=username,
        password_hash="pbkdf2_sha256$1$c2FsdA==$aGFzaA==",
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user.id


async def create_word(
    session, word, page_number, mastery_level=0, reviewed_at=None, attempts=0, user_id=None
):
    vocabulary = Vocabulary(
        pages_id=page_number,
        page_number=page_number,
        word=word,
        meaning=f"{word} meaning",
    )
    session.add(vocabulary)
    await session.commit()
    await session.refresh(vocabulary)
    vocabulary_id = vocabulary.id

    if user_id is not None:
        session.add(
            UserWordProgress(
                user_id=user_id,
                module="vocabulary",
                word_id=vocabulary_id,
                mastery_level=mastery_level,
                attempts=attempts,
                last_reviewed_at=reviewed_at,
            )
        )
        await session.commit()
    return vocabulary_id


# Transiciones de dominio según la regla de mastery_level
@pytest.mark.parametrize(
    ("current", "mode", "is_correct", "expected"),
    [
        (0, "flashcard", True, 1),
        (0, "writing", True, 2),
        (1, "writing", True, 2),
        (1, "flashcard", True, 1),
        (2, "flashcard", True, 3),
        (2, "writing", True, 3),
        (3, "flashcard", True, 3),
        (3, "writing", True, 3),
        (0, "flashcard", False, 0),
        (1, "flashcard", False, 1),
        (1, "writing", False, 1),
        (2, "flashcard", False, 1),
        (2, "writing", False, 1),
        (3, "flashcard", False, 2),
        (3, "writing", False, 2),
    ],
)
def test_next_mastery_level_transitions(current, mode, is_correct, expected):
    assert learning.next_mastery_level(current, mode, is_correct) == expected


# Progreso global del usuario: conteos y porcentajes
async def test_progress_counts_and_percentages():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        await create_word(session, "new-1", 1, user_id=user_id)
        await create_word(session, "new-2", 1)
        await create_word(session, "learning-1", 2, mastery_level=1, user_id=user_id)
        await create_word(session, "learning-2", 2, mastery_level=2, user_id=user_id)
        await create_word(session, "mastered-1", 3, mastery_level=3, user_id=user_id)

        progress = await learning.get_progress(session, learning.get_module("vocabulary"), user_id)

    assert progress == {
        "total_words": 5,
        "new_count": 2,
        "learning_count": 2,
        "mastered_count": 1,
        "mastered_percentage": 20.0,
        "learning_percentage": 40.0,
    }


# Un usuario nuevo arranca sin progreso aunque otro ya haya practicado
async def test_new_user_starts_with_no_progress():
    async with TestingSessionLocal() as session:
        first_user = await create_user(session, "firstuser")
        second_user = await create_user(session, "seconduser", "second@example.com")
        await create_word(session, "word-1", 1, mastery_level=3, user_id=first_user)
        await create_word(session, "word-2", 1, mastery_level=2, user_id=first_user)

        progress = await learning.get_progress(
            session, learning.get_module("vocabulary"), second_user
        )
        session_empty = await learning.build_session(
            session, learning.get_module("vocabulary"), user_id=second_user, limit=10
        )

    assert progress["new_count"] == 2
    assert progress["learning_count"] == 0
    assert progress["mastered_count"] == 0
    assert progress["learning_percentage"] == 0.0
    assert all(level is None or level.mastery_level == 0 for _, level in session_empty)


# Progreso vacío del módulo: todo en cero
async def test_progress_empty_module():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        progress = await learning.get_progress(session, learning.get_module("vocabulary"), user_id)

    assert progress["total_words"] == 0
    assert progress["mastered_percentage"] == 0.0
    assert progress["learning_percentage"] == 0.0


# Cola dinámica: 5 de repaso más antiguas, luego nuevas en orden del libro, luego dominadas
async def test_build_session_queue_order():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        module = learning.get_module("vocabulary")

        review_ids = []
        for index in range(6):
            review_ids.append(
                await create_word(
                    session,
                    f"review-{index}",
                    50,
                    mastery_level=1 if index % 2 == 0 else 2,
                    reviewed_at=BASE_TIME + timedelta(hours=index),
                    user_id=user_id,
                )
            )

        new_ids = [
            await create_word(session, "new-page2", 2),
            await create_word(session, "new-page1-a", 1),
            await create_word(session, "new-page1-b", 1),
        ]

        mastered_ids = [
            await create_word(
                session, "mastered-old", 60, mastery_level=3, reviewed_at=BASE_TIME, user_id=user_id
            ),
            await create_word(
                session,
                "mastered-new",
                60,
                mastery_level=3,
                reviewed_at=BASE_TIME + timedelta(days=1),
                user_id=user_id,
            ),
        ]

        batch = await learning.build_session(session, module, user_id=user_id, limit=15)

    batch_ids = [word.id for word, _ in batch]
    assert batch_ids[:5] == review_ids[:5]
    assert review_ids[5] not in batch_ids
    assert batch_ids[5:8] == [new_ids[1], new_ids[2], new_ids[0]]
    assert batch_ids[8:] == [mastered_ids[0], mastered_ids[1]]
    assert len(batch_ids) == len(set(batch_ids)) == 10


# Respeta limit y el tope de 5 de repaso prioritario
async def test_build_session_respects_limit():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        for index in range(7):
            await create_word(
                session,
                f"review-{index}",
                1,
                mastery_level=1,
                reviewed_at=BASE_TIME + timedelta(minutes=index),
                user_id=user_id,
            )
        await create_word(session, "new-1", 2)
        await create_word(session, "new-2", 2)

        batch = await learning.build_session(
            session, learning.get_module("vocabulary"), user_id=user_id, limit=3
        )

    assert [word.word for word, _ in batch] == ["review-0", "review-1", "review-2"]


# Registrar respuesta actualiza attempts, last_reviewed_at y mastery_level
async def test_register_answer_updates_state():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        word_id = await create_word(session, "word-1", 1)
        module = learning.get_module("vocabulary")

        word, progress = await learning.register_answer(
            session, module, word_id, "flashcard", True, user_id=user_id
        )
        assert progress.mastery_level == 1
        assert progress.attempts == 1
        assert progress.last_reviewed_at is not None

        _, progress = await learning.register_answer(
            session, module, word_id, "writing", True, user_id=user_id
        )
        assert progress.mastery_level == 2
        assert progress.attempts == 2

        _, progress = await learning.register_answer(
            session, module, word_id, "writing", False, user_id=user_id
        )
        assert progress.mastery_level == 1
        assert progress.attempts == 3

        missing = await learning.register_answer(
            session, module, 99999, "writing", True, user_id=user_id
        )
        assert missing is None

        # Otro usuario no ve el progreso del primero
        other_user = await create_user(session, "otheruser", "other@example.com")
        other_rows = (
            await session.execute(
                select(UserWordProgress).where(UserWordProgress.user_id == other_user)
            )
        ).scalars().all()
        assert other_rows == []


# HTTP: los endpoints de aprendizaje exigen token
def test_learning_endpoints_require_auth(client):
    assert client.get("/api/v1/vocabulary/progress").status_code == 401
    assert client.get("/api/v1/vocabulary/session").status_code == 401
    answer = client.patch(
        "/api/v1/vocabulary/words/1/answer", json={"mode": "flashcard", "is_correct": True}
    )
    assert answer.status_code == 401


# HTTP: GET /api/v1/{module}/progress con sesión inicia en cero
def test_progress_endpoint(auth_client):
    response = auth_client.get("/api/v1/vocabulary/progress")
    assert response.status_code == 200
    assert response.json() == {
        "total_words": 0,
        "new_count": 0,
        "learning_count": 0,
        "mastered_count": 0,
        "mastered_percentage": 0.0,
        "learning_percentage": 0.0,
    }


# HTTP: GET /api/v1/{module}/session devuelve 15 nuevas en orden del libro
def test_session_endpoint_default_limit(auth_client):
    for index in range(20):
        response = auth_client.post(
            "/api/rt_vocabularies/create_vocabulary",
            json={
                "pages_id": index,
                "page_number": index + 1,
                "word": f"word-{index}",
                "meaning": f"meaning-{index}",
            },
        )
        assert response.status_code == 201

    response = auth_client.get("/api/v1/vocabulary/session")

    assert response.status_code == 200
    batch = response.json()
    assert len(batch) == 15
    assert [item["word"] for item in batch] == [f"word-{index}" for index in range(15)]
    assert batch[0]["mastery_level"] == 0
    assert batch[0]["attempts"] == 0

    limited = auth_client.get("/api/v1/vocabulary/session?limit=3")
    assert limited.status_code == 200
    assert len(limited.json()) == 3


# HTTP: PATCH /api/v1/{module}/words/{id}/answer
def test_answer_endpoint_flow(auth_client):
    created = auth_client.post(
        "/api/rt_vocabularies/create_vocabulary",
        json={"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
    )
    word_id = created.json()["id"]

    flashcard = auth_client.patch(
        f"/api/v1/vocabulary/words/{word_id}/answer",
        json={"mode": "flashcard", "is_correct": True},
    )
    assert flashcard.status_code == 200
    assert flashcard.json()["mastery_level"] == 1
    assert flashcard.json()["attempts"] == 1
    assert flashcard.json()["last_reviewed_at"] is not None

    writing = auth_client.patch(
        f"/api/v1/vocabulary/words/{word_id}/answer",
        json={"mode": "writing", "is_correct": True},
    )
    assert writing.json()["mastery_level"] == 2
    assert writing.json()["attempts"] == 2

    mastered = auth_client.patch(
        f"/api/v1/vocabulary/words/{word_id}/answer",
        json={"mode": "flashcard", "is_correct": True},
    )
    assert mastered.json()["mastery_level"] == 3

    wrong = auth_client.patch(
        f"/api/v1/vocabulary/words/{word_id}/answer",
        json={"mode": "writing", "is_correct": False},
    )
    assert wrong.json()["mastery_level"] == 2
    assert wrong.json()["attempts"] == 4

    progress = auth_client.get("/api/v1/vocabulary/progress").json()
    assert progress["learning_count"] == 1
    assert progress["mastered_count"] == 0


# HTTP: dos usuarios distintos no comparten progreso
def test_two_users_have_separate_progress(client):
    def register_and_login(username, email):
        created = client.post(
            "/api/v1/auth/register",
            json={
                "name": "User",
                "lastname": "Test",
                "birth_date": "2000-01-01",
                "email": email,
                "username": username,
                "password": "password123",
                "confirm_password": "password123",
            },
        )
        assert created.status_code == 201, created.text
        login = client.post(
            "/api/v1/auth/login", json={"username": username, "password": "password123"}
        )
        assert login.status_code == 200
        return client.cookies.get("access_token")

    first_token = register_and_login("firstusr1", "first1@example.com")
    second_token = register_and_login("secondusr", "second1@example.com")

    word = client.post(
        "/api/rt_vocabularies/create_vocabulary",
        json={"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
    ).json()

    answer = client.patch(
        f"/api/v1/vocabulary/words/{word['id']}/answer",
        json={"mode": "writing", "is_correct": True},
        headers={"Authorization": f"Bearer {first_token}"},
    )
    assert answer.status_code == 200

    first_progress = client.get(
        "/api/v1/vocabulary/progress", headers={"Authorization": f"Bearer {first_token}"}
    ).json()
    second_progress = client.get(
        "/api/v1/vocabulary/progress", headers={"Authorization": f"Bearer {second_token}"}
    ).json()

    assert first_progress["learning_count"] == 1
    assert second_progress["learning_count"] == 0
    assert second_progress["new_count"] == 1


# HTTP: errores de validación y recursos inexistentes
def test_learning_endpoints_errors(auth_client):
    assert auth_client.get("/api/v1/unknown/progress").status_code == 404
    assert auth_client.get("/api/v1/unknown/progress").json()["detail"] == "Módulo no encontrado"

    assert auth_client.get("/api/v1/unknown/session").status_code == 404

    missing = auth_client.patch(
        "/api/v1/vocabulary/words/999/answer",
        json={"mode": "flashcard", "is_correct": True},
    )
    assert missing.status_code == 404
    assert missing.json()["detail"] == "Palabra no encontrada"

    invalid_mode = auth_client.patch(
        "/api/v1/vocabulary/words/1/answer",
        json={"mode": "speaking", "is_correct": True},
    )
    assert invalid_mode.status_code == 422


# Módulos habilitados: payload de creación, término esperado y extra esperado
MODULE_CASES = [
    (
        "vocabulary",
        "/api/rt_vocabularies/create_vocabulary",
        {"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
        "Car",
        {},
    ),
    (
        "idioms",
        "/api/rt_idioms/create_idiom",
        {
            "pages_id": 1,
            "page_number": 1,
            "phrase": "At the end of the day",
            "meaning": "Al final del día",
            "example": "At the end of the day, family is what matters.",
        },
        "At the end of the day",
        {"example": "At the end of the day, family is what matters."},
    ),
    (
        "verbs",
        "/api/rt_verbs/create_verb",
        {
            "pages_id": 1,
            "page_number": 1,
            "base_form": "Work",
            "meaning": "Trabajar",
            "present": "Work/s",
            "simple_past": "Worked",
            "present_part": "Walking",
            "past_part": "Worked",
        },
        "Work",
        {
            "present": "Work/s",
            "simple_past": "Worked",
            "present_part": "Walking",
            "past_part": "Worked",
        },
    ),
    (
        "synonyms",
        "/api/rt_synonyms/create_synonym",
        {"pages_id": 1, "page_number": 1, "word": "Abrupt", "synonym": "Sudden"},
        "Abrupt",
        {},
    ),
    (
        "sayings",
        "/api/rt_sayings/create_saying",
        {
            "pages_id": 1,
            "page_number": 1,
            "saying": "At your service",
            "meaning": "A sus órdenes",
            "example": "Whenever you need help, I am at your service.",
        },
        "At your service",
        {"example": "Whenever you need help, I am at your service."},
    ),
    (
        "countries",
        "/api/rt_countries/create_country",
        {"pages_id": 1, "page_number": 1, "country": "Japan", "adjective": "Japanese", "person": "A Japanese person"},
        "Japan",
        {"person": "A Japanese person"},
    ),
]


# Cada módulo registrado expone progreso, cola y respuesta con el mismo contrato
@pytest.mark.parametrize(("module", "post_url", "payload", "expected_word", "expected_extra"), MODULE_CASES)
def test_module_learning_flow(auth_client, module, post_url, payload, expected_word, expected_extra):
    created = auth_client.post(post_url, json=payload)
    assert created.status_code == 201, created.text

    progress = auth_client.get(f"/api/v1/{module}/progress")
    assert progress.status_code == 200
    assert progress.json()["total_words"] == 1
    assert progress.json()["new_count"] == 1

    session = auth_client.get(f"/api/v1/{module}/session?limit=15")
    assert session.status_code == 200
    batch = session.json()
    assert len(batch) == 1
    assert batch[0]["word"] == expected_word
    assert batch[0]["extra"] == expected_extra
    assert batch[0]["mastery_level"] == 0

    word_id = batch[0]["id"]
    answer_url = f"/api/v1/{module}/words/{word_id}/answer"

    flashcard = auth_client.patch(answer_url, json={"mode": "flashcard", "is_correct": True})
    assert flashcard.status_code == 200
    assert flashcard.json()["mastery_level"] == 1

    writing = auth_client.patch(answer_url, json={"mode": "writing", "is_correct": True})
    assert writing.json()["mastery_level"] == 2

    mastered = auth_client.patch(answer_url, json={"mode": "flashcard", "is_correct": True})
    assert mastered.json()["mastery_level"] == 3
    assert mastered.json()["attempts"] == 3
    assert mastered.json()["last_reviewed_at"] is not None

    assert auth_client.get(f"/api/v1/{module}/progress").json()["mastered_count"] == 1


# El progreso de un módulo no se mezcla con el de otro
def test_module_progress_is_isolated(auth_client):
    vocabulary = auth_client.post(
        "/api/rt_vocabularies/create_vocabulary",
        json={"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
    ).json()
    auth_client.post(
        "/api/rt_countries/create_country",
        json={"pages_id": 1, "page_number": 1, "country": "Japan", "adjective": "Japanese", "person": "A Japanese person"},
    )

    auth_client.patch(
        f"/api/v1/vocabulary/words/{vocabulary['id']}/answer",
        json={"mode": "writing", "is_correct": True},
    )

    assert auth_client.get("/api/v1/vocabulary/progress").json()["learning_count"] == 1
    assert auth_client.get("/api/v1/countries/progress").json()["learning_count"] == 0


# Rutas públicas de /api/v1 registradas
def test_v1_routes_exposed():
    paths = {path for path in app.openapi()["paths"] if path.startswith("/api/v1/")}
    assert paths == {
        "/api/v1/{module}/progress",
        "/api/v1/{module}/session",
        "/api/v1/{module}/words/{word_id}/answer",
        "/api/v1/auth/register",
        "/api/v1/auth/login",
        "/api/v1/auth/refresh",
        "/api/v1/auth/logout",
        "/api/v1/auth/me",
        "/api/v1/audio/speech",
        "/api/v1/profile",
        "/api/v1/profile/username",
        "/api/v1/profile/password",
        "/api/v1/exam",
    }


# La cola de sesiones alcanza todas las palabras del módulo (ninguna queda afuera)
async def test_session_queue_reaches_every_word():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        module = learning.get_module("vocabulary")
        words = [
            await create_word(
                session,
                f"w{index}",
                index % 3 + 1,
                mastery_level=(0, 1, 2, 3)[index % 4],
                reviewed_at=BASE_TIME + timedelta(minutes=index),
                user_id=user_id,
            )
            for index in range(12)
        ]
        seen: set[int] = set()

        for _ in range(40):
            batch = await learning.build_session(session, module, user_id=user_id, limit=15)
            ids = [word.id for word, _ in batch]
            assert len(ids) == len(set(ids))
            seen.update(ids)
            for word_id in ids:
                await learning.register_answer(session, module, word_id, "writing", True, user_id=user_id)
            if seen == set(words):
                break

    assert seen == set(words)


# Filtro verb_type: sólo verbos del tipo pedido (regular / irregular)
async def test_build_session_filters_verb_type():
    from app.models.md_Pages import Page
    from app.models.md_Verbs import Verb

    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        regular_page = Page(page_number=32, module_type="verbs", subtitle="Regular Verbs")
        irregular_page = Page(page_number=36, module_type="verbs", subtitle="Irregular Verbs")
        session.add_all([regular_page, irregular_page])
        await session.commit()
        await session.refresh(regular_page)
        await session.refresh(irregular_page)

        for base, page in (("Work", regular_page), ("Play", regular_page), ("Be", irregular_page), ("Go", irregular_page)):
            session.add(
                Verb(
                    pages_id=page.id,
                    page_number=page.page_number,
                    base_form=base,
                    meaning=f"{base} meaning",
                    present="",
                    simple_past="worked",
                    present_part="",
                    past_part="worked",
                )
            )
        await session.commit()

        module = learning.get_module("verbs")
        regular = await learning.build_session(session, module, user_id=user_id, limit=10, verb_type="regular")
        irregular = await learning.build_session(session, module, user_id=user_id, limit=10, verb_type="irregular")
        both = await learning.build_session(session, module, user_id=user_id, limit=10)

    assert sorted(word.base_form for word, _ in regular) == ["Play", "Work"]
    assert sorted(word.base_form for word, _ in irregular) == ["Be", "Go"]
    assert len(both) == 4


# HTTP: verb_type sólo aplica al módulo verbs y valida sus valores
def test_session_verb_type_validation(auth_client):
    assert auth_client.get("/api/v1/verbs/session?verb_type=irregular").status_code == 200
    response = auth_client.get("/api/v1/vocabulary/session?verb_type=irregular")
    assert response.status_code == 400
    assert response.json()["detail"] == "El filtro verb_type solo aplica al módulo verbs"
    assert auth_client.get("/api/v1/verbs/session?verb_type=foo").status_code == 422


# Regresión: filtro verb_type en las tres prioridades, límite y sin duplicados
async def test_build_session_verb_type_all_priorities_and_limit():
    from app.models.md_Pages import Page
    from app.models.md_Verbs import Verb

    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        reg = Page(page_number=32, module_type="verbs", subtitle="Regular Verbs")
        irr = Page(page_number=36, module_type="verbs", subtitle="Irregular Verbs")
        session.add_all([reg, irr])
        await session.commit()
        await session.refresh(reg)
        await session.refresh(irr)
        session.sync_session.expire_on_commit = False

        async def add(name, page, level, reviewed_at=None):
            verb = Verb(
                pages_id=page.id,
                page_number=page.page_number,
                base_form=name,
                meaning=f"{name} meaning",
                present="",
                simple_past="x",
                present_part="",
                past_part="x",
            )
            session.add(verb)
            await session.commit()
            await session.refresh(verb)
            session.add(
                UserWordProgress(
                    user_id=user_id,
                    module="verbs",
                    word_id=verb.id,
                    mastery_level=level,
                    last_reviewed_at=reviewed_at,
                )
            )
            await session.commit()

        for index in range(6):
            await add(f"irr-rev-{index}", irr, 1, BASE_TIME + timedelta(minutes=index))
        for index in range(3):
            await add(f"irr-new-{index}", irr, 0)
        await add("irr-mast", irr, 3, BASE_TIME - timedelta(days=1))
        await add("reg-rev", reg, 2, BASE_TIME - timedelta(days=2))
        await add("reg-new", reg, 0)
        await add("reg-mast", reg, 3, BASE_TIME - timedelta(days=3))

        module = learning.get_module("verbs")
        irregular = await learning.build_session(session, module, user_id=user_id, limit=50, verb_type="irregular")
        irregular_4 = await learning.build_session(session, module, user_id=user_id, limit=4, verb_type="irregular")
        irregular_7 = await learning.build_session(session, module, user_id=user_id, limit=7, verb_type="irregular")
        regular = await learning.build_session(session, module, user_id=user_id, limit=50, verb_type="regular")

    irregular_names = [word.base_form for word, _ in irregular]
    assert irregular_names == [
        "irr-rev-0",
        "irr-rev-1",
        "irr-rev-2",
        "irr-rev-3",
        "irr-rev-4",
        "irr-new-0",
        "irr-new-1",
        "irr-new-2",
        "irr-mast",
    ]
    assert len(irregular_names) == len(set(irregular_names))
    assert [word.base_form for word, _ in irregular_4] == [
        "irr-rev-0",
        "irr-rev-1",
        "irr-rev-2",
        "irr-rev-3",
    ]
    assert [word.base_form for word, _ in irregular_7] == [
        "irr-rev-0",
        "irr-rev-1",
        "irr-rev-2",
        "irr-rev-3",
        "irr-rev-4",
        "irr-new-0",
        "irr-new-1",
    ]
    assert [word.base_form for word, _ in regular] == ["reg-rev", "reg-new", "reg-mast"]


# Regresión HTTP: validación de verb_type en todos los módulos no-verbs
def test_session_verb_type_validation_all_modules(auth_client):
    assert auth_client.get("/api/v1/verbs/session?verb_type=regular").status_code == 200
    assert auth_client.get("/api/v1/verbs/session?verb_type=irregular").status_code == 200
    for value in ("foo", "Regular", ""):
        assert auth_client.get(f"/api/v1/verbs/session?verb_type={value}").status_code == 422
    for module in ("vocabulary", "idioms", "synonyms", "sayings", "countries"):
        response = auth_client.get(f"/api/v1/{module}/session?verb_type=irregular")
        assert response.status_code == 400
        assert response.json()["detail"] == "El filtro verb_type solo aplica al módulo verbs"


# Progreso filtrado por tipo de verbo (regular / irregular)
async def test_progress_filters_verbs_by_type():
    from app.models.md_Pages import Page
    from app.models.md_Verbs import Verb

    async with TestingSessionLocal() as session:
        session.sync_session.expire_on_commit = False
        user_id = await create_user(session)
        reg_page = Page(page_number=32, module_type="verbs", subtitle="Regular Verbs")
        irr_page = Page(page_number=36, module_type="verbs", subtitle="Irregular Verbs")
        session.add_all([reg_page, irr_page])
        await session.commit()

        async def add(base, page):
            verb = Verb(
                pages_id=page.id,
                page_number=page.page_number,
                base_form=base,
                meaning=f"{base} meaning",
                present="",
                simple_past="x",
                present_part="",
                past_part="x",
            )
            session.add(verb)
            await session.commit()
            await session.refresh(verb)
            return verb.id

        await add("Work", reg_page)
        await add("Play", reg_page)
        irregular_id = await add("Be", irr_page)
        await add("Go", irr_page)

        module = learning.get_module("verbs")
        await learning.register_answer(session, module, irregular_id, "writing", True, user_id=user_id)

        all_progress = await learning.get_progress(session, module, user_id)
        regular = await learning.get_progress(session, module, user_id, verb_type="regular")
        irregular = await learning.get_progress(session, module, user_id, verb_type="irregular")

    assert all_progress["total_words"] == 4
    assert regular["total_words"] == 2
    assert regular["new_count"] == 2
    assert regular["learning_count"] == 0
    assert irregular["total_words"] == 2
    assert irregular["new_count"] == 1
    assert irregular["learning_count"] == 1


# HTTP: verb_type también filtra /progress
def test_progress_verb_type_validation(auth_client):
    assert auth_client.get("/api/v1/verbs/progress?verb_type=irregular").status_code == 200
    response = auth_client.get("/api/v1/vocabulary/progress?verb_type=irregular")
    assert response.status_code == 400
    assert auth_client.get("/api/v1/verbs/progress?verb_type=foo").status_code == 422


# pool=studied: primero las palabras practicadas, luego las primeras del libro
async def test_session_pool_studied():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        module = learning.get_module("vocabulary")
        words = [
            await create_word(session, f"w{index}", index // 2 + 1)
            for index in range(8)
        ]
        # Estudia w3 y w6 (índices 3 y 6)
        await learning.register_answer(session, module, words[3], "flashcard", True, user_id=user_id)
        await learning.register_answer(session, module, words[6], "flashcard", True, user_id=user_id)

        studied = await learning.build_session(session, module, user_id=user_id, limit=5, pool="studied")
        studied_names = [word.word for word, _ in studied]

        new_user = await create_user(session, "newuser1", "newuser1@example.com")
        fresh = await learning.build_session(session, module, user_id=new_user, limit=5, pool="studied")
        fresh_names = [word.word for word, _ in fresh]

    assert studied_names == ["w3", "w6", "w0", "w1", "w2"]
    assert fresh_names == ["w0", "w1", "w2", "w3", "w4"]


# HTTP: session acepta pool=studied y rechaza valores inválidos
def test_session_pool_validation(auth_client):
    created = auth_client.post(
        "/api/rt_vocabularies/create_vocabulary",
        json={"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
    )
    assert created.status_code == 201

    response = auth_client.get("/api/v1/vocabulary/session?limit=5&pool=studied")
    assert response.status_code == 200
    assert [item["word"] for item in response.json()] == ["Car"]

    auth_client.patch(
        f"/api/v1/vocabulary/words/{response.json()[0]['id']}/answer",
        json={"mode": "flashcard", "is_correct": True},
    )
    again = auth_client.get("/api/v1/vocabulary/session?limit=5&pool=studied")
    assert [item["word"] for item in again.json()] == ["Car"]

    assert auth_client.get("/api/v1/vocabulary/session?pool=foo").status_code == 422


# pool=studied con verb_type: orden, límites y aislamiento entre usuarios
async def test_session_pool_studied_verb_type_order_limits_two_users():
    from app.models.md_Pages import Page
    from app.models.md_Verbs import Verb

    async with TestingSessionLocal() as session:
        session.sync_session.expire_on_commit = False
        module = learning.get_module("verbs")
        reg = Page(page_number=32, module_type="verbs", subtitle="Regular Verbs")
        irr = Page(page_number=36, module_type="verbs", subtitle="Irregular Verbs")
        session.add_all([reg, irr])
        await session.commit()

        async def add_verb(page, base):
            verb = Verb(
                pages_id=page.id,
                page_number=page.page_number,
                base_form=base,
                meaning="m",
                present="",
                simple_past="x",
                present_part="",
                past_part="x",
            )
            session.add(verb)
            await session.commit()
            await session.refresh(verb)
            return verb.id

        r0, r1, r2 = [await add_verb(reg, f"R{index}") for index in range(3)]
        i0, i1 = [await add_verb(irr, f"I{index}") for index in range(2)]
        u1 = await create_user(session, "pooluser1", "pool1@example.com")
        u2 = await create_user(session, "pooluser2", "pool2@example.com")
        await learning.register_answer(session, module, r1, "flashcard", True, user_id=u1)
        await learning.register_answer(session, module, i0, "flashcard", True, user_id=u1)
        reg_studied = await learning.build_session(
            session, module, user_id=u1, limit=3, verb_type="regular", pool="studied"
        )
        irr_studied = await learning.build_session(
            session, module, user_id=u1, limit=1, verb_type="irregular", pool="studied"
        )
        fresh = await learning.build_session(
            session, module, user_id=u2, limit=2, verb_type="regular", pool="studied"
        )
        reg_limited = await learning.build_session(
            session, module, user_id=u1, limit=1, verb_type="regular", pool="studied"
        )

    assert [word.id for word, _ in reg_studied] == [r1, r0, r2]
    assert [word.id for word, _ in irr_studied] == [i0]
    assert [word.id for word, _ in fresh] == [r0, r1]
    assert [word.id for word, _ in reg_limited] == [r1]


# Una fila de progreso con attempts=0 no cuenta como estudiada y sirve de relleno
async def test_session_pool_studied_ignores_zero_attempts_rows():
    async with TestingSessionLocal() as session:
        user_id = await create_user(session)
        module = learning.get_module("vocabulary")
        first = await create_word(session, "w0", 1)
        await create_word(session, "w1", 1)
        # Fila creada con attempts=0 (no estudiada)
        session.add(
            UserWordProgress(
                user_id=user_id,
                module="vocabulary",
                word_id=first,
                mastery_level=0,
                attempts=0,
            )
        )
        await session.commit()

        batch = await learning.build_session(session, module, user_id=user_id, limit=2, pool="studied")
        names = [word.word for word, _ in batch]

    assert names == ["w0", "w1"]
