# Función test para crear un saying (Éxitoso)
def test_create_saying_success(client):
    payload = {
        "pages_id": 1,
        "saying": "On the tip of the tongue",
        "meaning": "En la punta de la lengua",
        "example": "I had the word on the tip of the tongue"
    }

    response = client.post("/api/rt_sayings/create_saying", json=payload)
    assert response.status_code == 201

    data = response.json()
    assert data["saying"] == "On the tip of the tongue"
    assert "id" in data


# Función test para crear un saying (Fallido)
def test_create_saying_fail(client):
    payload = {
        "saying": "On the tip of the tongue"
    }

    response = client.post("/api/rt_sayings/create_saying", json=payload)
    assert response.status_code == 422
    data = response.json()
    assert "detail" in data


# Función test para obtener saying (Éxitoso)
def test_get_saying_succes(client):
    id_page_test = 5

    payload = {
        "pages_id": id_page_test,
        "saying": "On the tip of the tongue",
        "meaning": "En la punta de la lengua",
        "example": "I had the word on the tip of the tongue"
    }

    client.post("/api/rt_sayings/create_saying", json=payload)
    response = client.get(f"/api/rt_sayings/saying/{id_page_test}")

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

    assert len(data) == 1
    assert data[0]["saying"] == "On the tip of the tongue"
    assert data[0]["pages_id"] == 5


# Función test para obtener saying (Fallido)
def test_get_saying_fail(client):
    response = client.get("/api/rt_sayings/saying/99")

    assert response.status_code == 404
    assert response.json()["detail"] == "Saying no encontrados"


# Función test para actualizar saying (Éxitoso)
def test_patch_saying_success(client):
    payload = {
        "pages_id": 1,
        "saying": "On the tip of the tongue",
        "meaning": "En la punta de la lengua",
        "example": "I had the word on the tip of the tongue"
    }
    response_post = client.post("/api/rt_sayings/create_saying", json=payload)
    id_create = response_post.json()["id"]

    payload_patch = {"meaning": "Modificado"}
    response_patch = client.patch(f"/api/rt_sayings/update_saying/{id_create}", json=payload_patch)

    assert response_patch.status_code == 200
    data = response_patch.json()
    assert data["meaning"] == "Modificado"
    assert data["saying"] == "On the tip of the tongue"


# Función test para actualizar saying (Fallido)
def test_patch_saying_fail(client):
    payload_patch = {"meaning": "Modificado"}

    response = client.patch("/api/rt_sayings/update_saying/999", json=payload_patch)

    assert response.status_code == 404
    assert response.json()["detail"] == "Saying no encontrado"


# Función test para eliminar saying (Exitoso)
def test_delete_saying_succes(client):
    payload_crear = {
        "pages_id": 1,
        "saying": "On the tip of the tongue",
        "meaning": "En la punta de la lengua",
        "example": "I had the word on the tip of the tongue"
    }
    response_post = client.post("/api/rt_sayings/create_saying", json=payload_crear)
    id_creado = response_post.json()["id"]

    response_delete = client.delete(f"/api/rt_sayings/delete_saying/{id_creado}")

    assert response_delete.status_code == 204
    assert response_delete.content == b""

    response_verificar = client.get("/api/rt_sayings/saying/1")
    assert response_verificar.status_code == 404


# Función test para eliminar saying (Fallido)
def test_delete_saying_fail(client):
    response = client.delete("/api/rt_sayings/delete_saying/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Saying no encontrado"


# Función test de límite de longitud de saying alineado al modelo (100)
def test_create_saying_long_saying(client):

    payload = {
        "pages_id": 1,
        "saying": "s" * 100,
        "meaning": "Significado largo",
        "example": "Example with a long saying"
    }

    response = client.post("/api/rt_sayings/create_saying", json=payload)

    assert response.status_code == 201
    assert response.json()["saying"] == "s" * 100

    payload_excedido = {**payload, "saying": "s" * 101}
    response_excedido = client.post("/api/rt_sayings/create_saying", json=payload_excedido)

    assert response_excedido.status_code == 422
    assert "detail" in response_excedido.json()

    response_verificar = client.get("/api/rt_sayings/saying/1")
    assert len(response_verificar.json()) == 1
