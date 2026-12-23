from fastapi.testclient import TestClient

import app.main as main_mod
from app.main import app


# Función test del contrato de códigos de estado expuesto en OpenAPI
def test_openapi_status_codes_contract():
    paths = app.openapi()["paths"]
    posts = [
        (path, op)
        for path, path_item in paths.items()
        for method, op in path_item.items()
        if method == "post"
    ]
    deletes = [op for path in paths.values() for method, op in path.items() if method == "delete"]
    patches = [op for path in paths.values() for method, op in path.items() if method == "patch"]

    # Login, refresh y cambio de contraseña responden 200; logout 204; el resto de POST crea con 201
    expected_post_status = {
        "/api/v1/auth/login": "200",
        "/api/v1/auth/refresh": "200",
        "/api/v1/auth/logout": "204",
        "/api/v1/profile/password": "200",
    }
    assert posts and all(
        expected_post_status.get(path, "201") in op["responses"] for path, op in posts
    )
    assert deletes and all("204" in op["responses"] for op in deletes)
    assert patches and all("200" in op["responses"] for op in patches)


# Función test del handler global de errores no controlados
def test_global_exception_handler_hides_details():
    async def boom():
        raise RuntimeError("detalle interno sensible")

    app.router.add_api_route("/__probe_boom__", boom)
    try:
        with TestClient(app, raise_server_exceptions=False) as client:
            response = client.get("/__probe_boom__")
    finally:
        app.router.routes[:] = [
            route for route in app.router.routes if getattr(route, "path", "") != "/__probe_boom__"
        ]

    assert response.status_code == 500
    assert response.json() == {"detail": "Error interno del servidor"}


# Función test del lifespan: libera el engine al cerrar la aplicación
def test_lifespan_disposes_engine(monkeypatch):
    disposed = []
    real_engine = main_mod.engine

    class SpyEngine:
        def connect(self, *args, **kwargs):
            return real_engine.connect(*args, **kwargs)

        async def dispose(self, *args, **kwargs):
            disposed.append(1)
            return await real_engine.dispose(*args, **kwargs)

    monkeypatch.setattr(main_mod, "engine", SpyEngine())

    with TestClient(app):
        pass

    assert disposed == [1]
