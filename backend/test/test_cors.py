from app.core.config import settings


def _preflight(client, origin):
    return client.options(
        "/api/v1/vocabulary/progress",
        headers={"Origin": origin, "Access-Control-Request-Method": "GET"},
    )


# Los orígenes configurados y los túneles de Cloudflare pasan el CORS
def test_cors_allows_local_and_tunnel_origins(client):
    local = _preflight(client, settings.url_localhost_frontend)
    assert local.headers.get("access-control-allow-origin") == settings.url_localhost_frontend

    tunnel_origin = "https://demo-123.trycloudflare.com"
    tunnel = _preflight(client, tunnel_origin)
    assert tunnel.headers.get("access-control-allow-origin") == tunnel_origin


# Un origen ajeno no recibe cabecera CORS
def test_cors_blocks_unknown_origin(client):
    response = _preflight(client, "https://evil.example.com")
    assert "access-control-allow-origin" not in response.headers
