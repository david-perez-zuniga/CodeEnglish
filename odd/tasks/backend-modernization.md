# Backend modernization: Python 3.13+ syntax, project hygiene and outdated backend debt

Scope: `backend/` only, on feature branch `chore/backend-modernization`.

## Specs

- **S1** (user, verbatim):
  > Actualiza el código del backend, que ya no se use la versión 3.9, luego migramos a la versión 3.15 de python. Actualiza lo defasado para que en un futuro no de errores de versiones
- **S2** (user, verbatim):
  > Procede con todos los cambios necesarios y has git commit y git push de acuerdo a cada feature

## Tasks

- T1 (S1) — Modernize backend annotations to PEP 585/604, drop legacy `typing` generics, replace deprecated `sqlalchemy.future`, add `pyproject.toml` + `.python-version` + `requirements-dev.txt` + ruff config. Route: inline. Commit: `84e888d` `chore(backend): modernize to Python 3.13+ syntax and add ruff project config` (454 authored lines — slice boundary after this commit).
- T2 (S1, S2) — Close schema drift: restore the lost Alembic migration `1b2c3d4e5f6a` (exists only as `.pyc`), align `sch_vocabulary` (100/255) and `sch_idiom` (`phrase` 100) with models, add regression tests. Route: inline. Commit: `06123f5` `fix(backend): align schema max lengths and restore vocabularies migration`.
- T3 (S1, S2) — Replace `print()` in `app/` with logging configured by `LOG_LEVEL`, add FastAPI `lifespan` (DB ping + engine dispose). Route: inline. Commit: `3a671c8` `feat(backend): add logging and application lifespan`.
- T4 (S1, S2) — Standardize HTTP contract and error handling: `201` on POST, `204` on DELETE, `response_model` on PATCH, `raise ... from` (B904), `logger.exception` on unexpected errors, global exception handler; update tests. Route: inline. Commit: `655d106` `feat(backend): standardize HTTP status codes and error handling`.
- T5 (S1, S2) — Fix `test_delete_idiom_success` so it verifies the deletion through the real endpoint instead of the bogus `/router/...` URL. Route: inline. Commit: `fe5e031` `test(backend): verify idiom deletion through the real endpoint`.

## Log

- L1: Actualiza el código del backend, que ya no se use la versión 3.9, luego migramos a la versión 3.15 de python. Actualiza lo defasado para que en un futuro no de errores de versiones
- L2: Procede con todos los cambios necesarios y has git commit y git push de acuerdo a cada feature
- L3 (evidence): branch `chore/backend-modernization` created from `main` (50e35d8). Slice boundary: T1 (84e888d) 454 authored lines; T2–T5 follow as separate work-unit commits (1034 authored lines total across 5 commits) because T1 alone crossed the ~400-line slice.
- L4 (evidence): `ruff check app test alembic *.py` clean; `pytest test` 56 passed (also with `-W error::DeprecationWarning`); `alembic upgrade head --sql` reaches 1b2c3d4e5f6a; OpenAPI schema builds (28 paths).
- L5 (decision): out of scope of this feature — real auth/JWT, pagination, seed CLI idempotency, `StrEnum` for `module_type`, frontend work, CI/Dockerfile/README.
