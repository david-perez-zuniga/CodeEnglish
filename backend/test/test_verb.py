# Función test para crear un verbo (Éxitoso)
def test_create_verb(client):
    payload = {
        "pages_id": 1,
        "base_form": "Buy",
        "meaning": "Comprar",
        "present": "Buys",
        "simple_past": "Bought",
        "present_part": "Buying",
        "past_part": "Bought"
    }

    response = client.post("/api/rt_verbs/create_verb", json=payload)

    assert response.status_code == 201

    data = response.json()
    assert data["base_form"] == "Buy"
    assert "id" in data


# Función test de crear verbo (Fallido)
def test_create_verb_fail(client):
    payload = {
        "base_form": "Incompleto",
    }

    response = client.post("/api/rt_verbs/create_verb", json=payload)

    assert response.status_code == 422
    data = response.json()
    assert "detail" in data


# Función test para GET (Éxitoso)
def test_get_verb_succes(client):

    id_pagina_prueba = 5
    payload = {
        "pages_id": id_pagina_prueba,
        "base_form": "Buy",
        "meaning": "Comprar",
        "present": "Buys",
        "simple_past": "Bought",
        "present_part": "Buying",
        "past_part": "Bought"
    }
    client.post("/api/rt_verbs/create_verb", json=payload)

    response = client.get(f"/api/rt_verbs/verbs/{id_pagina_prueba}")

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

    assert len(data) == 1
    assert data[0]["base_form"] == "Buy"
    assert data[0]["pages_id"] == 5


# Función test de ENPOINT GET (fallido)
def test_get_verb_fail(client):

    response = client.get("/api/rt_verbs/verbs/99")

    assert response.status_code == 404
    assert response.json()["detail"] == "Verbos no encontrados"


# Función test para actualizar verbo (Éxitoso)
def test_update_verb_success(client):
    payload = {
        "pages_id": 1,
        "base_form": "Buy",
        "meaning": "Comprar",
        "present": "Buys",
        "simple_past": "Bought",
        "present_part": "Buying",
        "past_part": "Bought"
    }

    response = client.post("/api/rt_verbs/create_verb", json=payload)
    id_create = response.json()["id"]

    payload_patch = {
        "base_form": "Purchase"
    }

    response_patch = client.patch(f"/api/rt_verbs/update_verb/{id_create}", json=payload_patch)

    assert response_patch.status_code == 200
    data = response_patch.json()

    assert data["base_form"] == "Purchase"
    assert data["meaning"] == "Comprar"


# Función test para actualizar verbo (fallido)
def test_update_verb_fail(client):
    payload_patch = {"base_form": "Buy"}

    response = client.patch("/api/rt_verbs/update_verb/999", json=payload_patch)

    assert response.status_code == 404
    assert response.json()["detail"] == "Verbo no encontrado"


# Función test para ENDPOINT DELETE (éxitoso)
def test_delete_verb_succes(client):

    payload_post = {
        "pages_id": 1,
        "base_form": "Buy",
        "meaning": "Comprar",
        "present": "Buys",
        "simple_past": "Bought",
        "present_part": "Buying",
        "past_part": "Bought"
    }
    response_post = client.post("/api/rt_verbs/create_verb", json=payload_post)
    id_created = response_post.json()["id"]

    response_delete = client.delete(f"/api/rt_verbs/delete_verb/{id_created}")

    assert response_delete.status_code == 204
    assert response_delete.content == b""

    response_review = client.get("/api/rt_verbs/verbs/1")
    assert response_review.status_code == 404


# Función test para ENDPOINT DELETE (fallido)
def test_delete_verb_fail(client):
    response = client.delete("/api/rt_verbs/delete_verb/99")

    assert response.status_code == 404
    assert response.json()["detail"] == "Verbo no encontrado"


# Función test del límite de longitud de VerbUpdate alineado al modelo (25)
def test_update_verb_length_limit(client):

    payload_crear = {
        "pages_id": 1,
        "base_form": "Buy",
        "meaning": "Comprar",
        "present": "Buys",
        "simple_past": "Bought",
        "present_part": "Buying",
        "past_part": "Bought"
    }
    response_post = client.post("/api/rt_verbs/create_verb", json=payload_crear)
    id_creado = response_post.json()["id"]

    payload_excedido = {"base_form": "b" * 26}
    response_excedido = client.patch(f"/api/rt_verbs/update_verb/{id_creado}", json=payload_excedido)

    assert response_excedido.status_code == 422
    assert "detail" in response_excedido.json()

    payload_valido = {"base_form": "b" * 25}
    response_valido = client.patch(f"/api/rt_verbs/update_verb/{id_creado}", json=payload_valido)

    assert response_valido.status_code == 200
    assert response_valido.json()["base_form"] == "b" * 25
