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
    assert data["expires_in"] == 900
    assert data["user"]["username"] == "janedoe1"
    assert "access_token" not in data
    assert "refresh_token" not in data
    access_cookie = client.cookies.get("access_token")
    refresh_cookie = client.cookies.get("refresh_token")
    assert access_cookie and refresh_cookie
    payload = auth.decode_access_token(access_cookie)
    assert payload is not None
    assert payload["sub"] == str(user["id"])
    refresh_payload = auth.decode_refresh_token(refresh_cookie)
    assert refresh_payload is not None
    assert refresh_payload["sub"] == str(user["id"])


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
    assert expires_in == 900
    assert auth.decode_access_token(token) is not None
    assert auth.decode_access_token(token[:-2] + "xx") is None
    # Un refresh token no sirve como access token y viceversa
    refresh, refresh_expires_in = auth.create_refresh_token(1)
    assert refresh_expires_in == 604800
    assert auth.decode_refresh_token(refresh) is not None
    assert auth.decode_access_token(refresh) is None
    assert auth.decode_refresh_token(token) is None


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


# Límite de 8 caracteres exacto tras normalizar (7 rechazado, 8 aceptado)
def test_register_boundary_username_after_trim(client):
    seven = client.post("/api/v1/auth/register", json=_register_payload(username="abcdefg"))
    eight = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="abcdefgh", email="eight@example.com"),
    )
    assert seven.status_code == 422
    assert eight.status_code == 201
    assert eight.json()["username"] == "abcdefgh"


# Un username corto con espacios no crea usuario ni reserva el email
def test_padded_short_username_creates_no_user(client):
    short = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="  john  ", email="john@example.com"),
    )
    follow = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="validuser1", email="john@example.com"),
    )
    assert short.status_code == 422
    assert follow.status_code == 201


# Email duplicado sin distinguir mayúsculas y login con username normalizado
def test_duplicate_email_case_insensitive_and_login_normalized(client):
    created = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="  JaneDoe1  ", email="  JANE@EXAMPLE.COM "),
    )
    assert created.status_code == 201

    duplicate = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="otrouser1", email="JANE@example.com"),
    )
    assert duplicate.status_code == 409
    assert duplicate.json()["detail"] == "Email already registered"

    login = client.post(
        "/api/v1/auth/login",
        json={"username": "  JaneDoe1  ", "password": "password123"},
    )
    assert login.status_code == 200
    assert login.json()["user"]["username"] == "janedoe1"


# Un usuario inexistente también ejecuta la verificación PBKDF2 (sin oráculo de tiempos)
def test_login_unknown_user_runs_dummy_pbkdf2(client, monkeypatch):
    calls = []
    real_verify = auth.verify_password

    def spy(password, stored):
        calls.append(stored)
        return real_verify(password, stored)

    monkeypatch.setattr(auth, "verify_password", spy)
    response = client.post(
        "/api/v1/auth/login", json={"username": "nobody123", "password": "password123"}
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid username or password"
    assert len(calls) == 1
    assert calls[0].startswith("pbkdf2_sha256$260000$")


def _login(client, username="janedoe1", password="password123"):
    return client.post("/api/v1/auth/login", json={"username": username, "password": password})


def _set_cookie_headers(response):
    raw = response.headers.get_list("set-cookie")
    cookies = {}
    for header in raw:
        name, _, rest = header.partition("=")
        cookies.setdefault(name.strip(), []).append(("Header " + rest, header))
    return cookies


# El login deja cookies HttpOnly con duración de 15 minutos y 7 días
def test_login_sets_session_cookies(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201
    login = _login(client)
    assert login.status_code == 200

    raw = login.headers.get_list("set-cookie")
    access = next(header for header in raw if header.startswith("access_token="))
    refresh = next(header for header in raw if header.startswith("refresh_token="))
    for header in (access, refresh):
        assert "HttpOnly" in header
        assert "SameSite=lax" in header.lower() or "samesite=lax" in header.lower()
        assert "Secure" not in header
    assert "Max-Age=900" in access
    assert "Path=/" in access
    assert "Max-Age=604800" in refresh
    assert "Path=/api/v1/auth" in refresh

    access_token = client.cookies.get("access_token")
    refresh_token = client.cookies.get("refresh_token")
    access_payload = auth.decode_access_token(access_token)
    refresh_payload = auth.decode_refresh_token(refresh_token)
    now = int(__import__("time").time())
    assert access_payload["exp"] - now <= 900 and access_payload["exp"] - now > 880
    assert refresh_payload["exp"] - now <= 604800 and refresh_payload["exp"] - now > 604780
    assert refresh_payload["exp"] - access_payload["exp"] == 604800 - 900


# Duraciones exactas de los tokens: access 900 s (15 min), refresh 604800 s (7 días)
def test_token_ttl_is_15_minutes_and_7_days(monkeypatch):
    import time as time_module

    fixed_now = 1_700_000_000
    real_datetime = auth.datetime

    class FixedDateTime(real_datetime):
        @classmethod
        def now(cls, tz=None):
            return real_datetime.fromtimestamp(fixed_now, tz=tz)

    monkeypatch.setattr(auth, "datetime", FixedDateTime)
    access, expires_in = auth.create_access_token(7)
    refresh, refresh_expires_in = auth.create_refresh_token(7)
    assert expires_in == 900
    assert refresh_expires_in == 604800
    assert auth.decode_access_token(access)["exp"] == fixed_now + 900
    assert auth.decode_refresh_token(refresh)["exp"] == fixed_now + 604800
    assert time_module.time() > 0


# /refresh renueva la sesión usando la cookie refresh y rota ambas cookies
def test_refresh_rotates_cookies(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201
    assert _login(client).status_code == 200
    old_refresh = client.cookies.get("refresh_token")

    refreshed = client.post("/api/v1/auth/refresh")
    assert refreshed.status_code == 200
    data = refreshed.json()
    assert data["expires_in"] == 900
    assert data["user"]["username"] == "janedoe1"
    assert client.cookies.get("access_token") is not None
    assert client.cookies.get("refresh_token") != old_refresh
    assert client.get("/api/v1/auth/me").status_code == 200


# /refresh rechaza un access token como refresh y limpia las cookies
def test_refresh_rejects_access_token_and_clears_cookies(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201
    assert _login(client).status_code == 200
    access_token = client.cookies.get("access_token")

    client.cookies.clear()
    client.cookies.set("refresh_token", access_token)
    response = client.post("/api/v1/auth/refresh")
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid refresh token"
    cleared = response.headers.get_list("set-cookie")
    assert any(header.startswith("access_token=") for header in cleared)
    assert any(header.startswith("refresh_token=") for header in cleared)


# /refresh sin cookie o con token basura devuelve 401
def test_refresh_without_valid_cookie(client):
    assert client.post("/api/v1/auth/refresh").status_code == 401
    client.cookies.set("refresh_token", "basura")
    assert client.post("/api/v1/auth/refresh").status_code == 401


# Un refresh token no sirve para autenticar endpoints protegidos
def test_refresh_token_cannot_access_protected_endpoints(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201
    assert _login(client).status_code == 200
    refresh_token = client.cookies.get("refresh_token")

    headers = {"Authorization": f"Bearer {refresh_token}"}
    assert client.get("/api/v1/profile", headers=headers).status_code == 401
    assert client.get("/api/v1/exam", headers=headers).status_code == 401


# Endpoints protegidos aceptan sólo la cookie (sin header) y también Bearer
def test_protected_endpoints_accept_cookie_and_bearer(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201
    assert _login(client).status_code == 200
    access_token = client.cookies.get("access_token")

    # Sólo cookie
    client.cookies.clear()
    client.cookies.set("access_token", access_token)
    me = client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["username"] == "janedoe1"

    # Sólo Bearer (sin cookie)
    client.cookies.clear()
    bearer = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access_token}"})
    assert bearer.status_code == 200
    assert bearer.json()["username"] == "janedoe1"

    # Sin cookie ni header
    client.cookies.clear()
    assert client.get("/api/v1/auth/me").status_code == 401


# Logout borra las cookies y deja de dar acceso
def test_logout_clears_cookies(client):
    assert client.post("/api/v1/auth/register", json=_register_payload()).status_code == 201
    assert _login(client).status_code == 200
    assert client.get("/api/v1/auth/me").status_code == 200

    logout = client.post("/api/v1/auth/logout")
    assert logout.status_code == 204
    assert logout.content == b""
    raw = logout.headers.get_list("set-cookie")
    assert any(header.startswith("access_token=") for header in raw)
    assert any(header.startswith("refresh_token=") for header in raw)
    assert client.get("/api/v1/auth/me").status_code == 401
