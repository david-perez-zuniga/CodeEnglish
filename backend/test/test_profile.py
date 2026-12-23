def _register(client, username, email):
    created = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Ana",
            "lastname": "Perez",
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
    assert login.status_code == 200, login.text
    data = login.json()
    return {"Authorization": f"Bearer {client.cookies.get('access_token')}"}, data


# El perfil exige sesión
def test_profile_requires_auth(client):
    assert client.get("/api/v1/profile").status_code == 401
    assert client.patch("/api/v1/profile/username", json={"username": "nuevouser1"}).status_code == 401
    assert (
        client.post(
            "/api/v1/profile/password",
            json={
                "current_password": "password123",
                "new_password": "newpassword1",
                "confirm_password": "newpassword1",
            },
        ).status_code
        == 401
    )


# El perfil devuelve el usuario y el progreso de los seis módulos (nuevo = todo en cero)
def test_profile_progress_for_new_user(client):
    headers, data = _register(client, "profile01", "profile01@example.com")

    response = client.get("/api/v1/profile", headers=headers)
    assert response.status_code == 200
    profile = response.json()

    assert profile["user"]["username"] == "profile01"
    assert profile["user"]["id"] == data["user"]["id"]
    assert "password_hash" not in profile["user"]

    modules = {entry["module"]: entry for entry in profile["modules"]}
    assert set(modules) == {"vocabulary", "idioms", "verbs", "synonyms", "sayings", "countries"}
    for entry in modules.values():
        assert entry["total_words"] == 0
        assert entry["mastered_percentage"] == 0.0
        assert entry["learning_percentage"] == 0.0


# El perfil refleja el progreso real del usuario en cada módulo
def test_profile_reflects_module_progress(client):
    headers, _ = _register(client, "profile02", "profile02@example.com")

    word = client.post(
        "/api/rt_vocabularies/create_vocabulary",
        json={"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
    ).json()
    client.patch(
        f"/api/v1/vocabulary/words/{word['id']}/answer",
        json={"mode": "writing", "is_correct": True},
        headers=headers,
    )

    profile = client.get("/api/v1/profile", headers=headers).json()
    modules = {entry["module"]: entry for entry in profile["modules"]}
    assert modules["vocabulary"]["total_words"] == 1
    assert modules["vocabulary"]["learning_count"] == 1
    assert modules["vocabulary"]["learning_percentage"] == 100.0
    assert modules["countries"]["learning_count"] == 0


# Cambiar nombre de usuario: normaliza, valida mínimo 8 y no permite repetidos
def test_update_username(client):
    headers, _ = _register(client, "profile03", "profile03@example.com")
    _register(client, "profile04", "profile04@example.com")

    updated = client.patch(
        "/api/v1/profile/username", json={"username": "  NewName01  "}, headers=headers
    )
    assert updated.status_code == 200
    assert updated.json()["username"] == "newname01"

    taken = client.patch(
        "/api/v1/profile/username", json={"username": "PROFILE04"}, headers=headers
    )
    assert taken.status_code == 409
    assert taken.json()["detail"] == "Username already in use"

    short = client.patch(
        "/api/v1/profile/username", json={"username": "  corto  "}, headers=headers
    )
    assert short.status_code == 422

    # El login usa el username nuevo
    login = client.post(
        "/api/v1/auth/login", json={"username": "newname01", "password": "password123"}
    )
    assert login.status_code == 200


# Cambiar contraseña: valida la actual, el mínimo y la confirmación
def test_change_password(client):
    headers, _ = _register(client, "profile05", "profile05@example.com")

    wrong_current = client.post(
        "/api/v1/profile/password",
        json={
            "current_password": "incorrecta1",
            "new_password": "newpassword1",
            "confirm_password": "newpassword1",
        },
        headers=headers,
    )
    assert wrong_current.status_code == 401
    assert wrong_current.json()["detail"] == "Current password is incorrect"

    short = client.post(
        "/api/v1/profile/password",
        json={
            "current_password": "password123",
            "new_password": "short12",
            "confirm_password": "short12",
        },
        headers=headers,
    )
    assert short.status_code == 422

    mismatch = client.post(
        "/api/v1/profile/password",
        json={
            "current_password": "password123",
            "new_password": "newpassword1",
            "confirm_password": "newpassword2",
        },
        headers=headers,
    )
    assert mismatch.status_code == 422

    changed = client.post(
        "/api/v1/profile/password",
        json={
            "current_password": "password123",
            "new_password": "newpassword1",
            "confirm_password": "newpassword1",
        },
        headers=headers,
    )
    assert changed.status_code == 200

    old_login = client.post(
        "/api/v1/auth/login", json={"username": "profile05", "password": "password123"}
    )
    assert old_login.status_code == 401
    new_login = client.post(
        "/api/v1/auth/login", json={"username": "profile05", "password": "newpassword1"}
    )
    assert new_login.status_code == 200


# Tokens inválidos, manipulados o de usuarios inexistentes no acceden al progreso
def test_learning_rejects_bad_tokens(client):
    from app.services import auth

    signed, _ = auth.create_access_token(1)
    tampered = signed[:-2] + "xx"
    unknown_user, _ = auth.create_access_token(999999)

    for header in (
        "Bearer no-es-un-token",
        f"Bearer {tampered}",
        f"Bearer {unknown_user}",
        "Basic abc123",
        "",
    ):
        headers = {"Authorization": header} if header else {}
        assert client.get("/api/v1/vocabulary/progress", headers=headers).status_code == 401
        assert client.get("/api/v1/vocabulary/session", headers=headers).status_code == 401
        assert client.get("/api/v1/profile", headers=headers).status_code == 401


# Un usuario nuevo arranca limpio aunque otros ya hayan practicado
def test_new_user_starts_clean_after_others_practiced(client):
    first_headers, _ = _register(client, "isolation1", "isolation1@example.com")
    word = client.post(
        "/api/rt_vocabularies/create_vocabulary",
        json={"pages_id": 1, "page_number": 1, "word": "Car", "meaning": "Carro"},
    ).json()
    for _ in range(2):
        client.patch(
            f"/api/v1/vocabulary/words/{word['id']}/answer",
            json={"mode": "writing", "is_correct": True},
            headers=first_headers,
        )

    second_headers, _ = _register(client, "isolation2", "isolation2@example.com")
    progress = client.get("/api/v1/vocabulary/progress", headers=second_headers).json()
    profile = client.get("/api/v1/profile", headers=second_headers).json()

    assert progress["total_words"] == 1
    assert progress["new_count"] == 1
    assert progress["learning_count"] == 0
    assert progress["mastered_count"] == 0
    vocabulary = next(entry for entry in profile["modules"] if entry["module"] == "vocabulary")
    assert vocabulary["mastered_count"] == 0
    assert vocabulary["learning_percentage"] == 0.0
