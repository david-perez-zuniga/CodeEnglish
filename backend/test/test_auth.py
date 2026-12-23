from app.services import auth


def _register_payload(**overrides):
    payload = {
        "name": "Jane",
        "lastname": "Doe",
        "birth_date": "2000-05-10",
        "email": "jane@example.com",
        "username": "janedoe1",
        "password": "password123",
        "confirm_password": "password123",
    }
    payload.update(overrides)
    return payload


# Registro exitoso y login con token
def test_register_and_login_success(client):
    created = client.post("/api/v1/auth/register", json=_register_payload())
    assert created.status_code == 201
    user = created.json()
    assert user["username"] == "janedoe1"
    assert user["email"] == "jane@example.com"
    assert "password" not in user and "password_hash" not in user

    login = client.post(
        "/api/v1/auth/login", json={"username": "janedoe1", "password": "password123"}
    )
    assert login.status_code == 200
    data = login.json()
    assert data["token_type"] == "bearer"
    assert data["user"]["username"] == "janedoe1"
    payload = auth.decode_access_token(data["access_token"])
    assert payload is not None
    assert payload["sub"] == str(user["id"])


# Username repetido (también ignorando mayúsculas/espacios) devuelve 409
def test_register_duplicate_username(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201

    duplicate = client.post(
        "/api/v1/auth/register",
        json=_register_payload(email="otro@example.com", username="  JaneDoe1  "),
    )
    assert duplicate.status_code == 409
    assert duplicate.json()["detail"] == "Username already in use"


# Email repetido devuelve 409
def test_register_duplicate_email(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201

    duplicate = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="otrouser1"),
    )
    assert duplicate.status_code == 409
    assert duplicate.json()["detail"] == "Email already registered"


# Validaciones: username y password mínimo 8, confirmación coincidente, email válido
def test_register_validation(client):
    short_username = client.post(
        "/api/v1/auth/register", json=_register_payload(username="jane123")
    )
    assert short_username.status_code == 422

    short_password = client.post(
        "/api/v1/auth/register",
        json=_register_payload(password="short12", confirm_password="short12"),
    )
    assert short_password.status_code == 422

    mismatch = client.post(
        "/api/v1/auth/register",
        json=_register_payload(confirm_password="different123"),
    )
    assert mismatch.status_code == 422

    bad_email = client.post(
        "/api/v1/auth/register", json=_register_payload(email="no-es-email")
    )
    assert bad_email.status_code == 422


# Login con credenciales inválidas
def test_login_invalid_credentials(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201

    wrong_password = client.post(
        "/api/v1/auth/login", json={"username": "janedoe1", "password": "wrongpass1"}
    )
    assert wrong_password.status_code == 401
    assert wrong_password.json()["detail"] == "Invalid username or password"

    unknown_user = client.post(
        "/api/v1/auth/login", json={"username": "nadie1234", "password": "password123"}
    )
    assert unknown_user.status_code == 401


# La contraseña se guarda hasheada y el token rechaza firmas inválidas
def test_password_hash_and_token_signature():
    stored = auth.hash_password("password123")
    assert stored.startswith("pbkdf2_sha256$")
    assert "password123" not in stored
    assert auth.verify_password("password123", stored)
    assert not auth.verify_password("password124", stored)

    token, expires_in = auth.create_access_token(1)
    assert expires_in > 0
    assert auth.decode_access_token(token) is not None
    assert auth.decode_access_token(token[:-2] + "xx") is None


# El username con espacios no debe saltarse el mínimo de 8 tras normalizar
def test_register_padded_short_username_rejected(client):
    response = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="  john  ", email="john@example.com"),
    )
    assert response.status_code == 422


# El username y el email se guardan normalizados (sin espacios y en minúsculas)
def test_register_normalizes_username_and_email(client):
    response = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="  JaneDoe1  ", email="  JANE@EXAMPLE.COM "),
    )
    assert response.status_code == 201
    assert response.json()["username"] == "janedoe1"
    assert response.json()["email"] == "jane@example.com"
