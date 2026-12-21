# Backend modernization: Python 3.13+ syntax, project hygiene and outdated backend debt

Scope: `backend/` only; delivered directly on `main` as work-unit commits (the temporary `chore/backend-modernization` branch was removed after the user asked to push on `main`).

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
- T6 (S1, S2) — Verifier advisory: `VerbUpdate` max lengths aligned to `String(25)` plus durable contract tests (OpenAPI 201/204/200, global handler, lifespan dispose). Route: inline. Commits: `34c0dca`, `5811f6c`.

## Log

- L1: Actualiza el código del backend, que ya no se use la versión 3.9, luego migramos a la versión 3.15 de python. Actualiza lo defasado para que en un futuro no de errores de versiones
- L2: Procede con todos los cambios necesarios y has git commit y git push de acuerdo a cada feature
- L3 (evidence): branch `chore/backend-modernization` created from `main` (50e35d8). Slice boundary: T1 (84e888d) 454 authored lines; T2–T5 follow as separate work-unit commits (1034 authored lines total across 5 commits) because T1 alone crossed the ~400-line slice.
- L4 (evidence): `ruff check app test alembic *.py` clean; `pytest test` 56 passed (also with `-W error::DeprecationWarning`); `alembic upgrade head --sql` reaches 1b2c3d4e5f6a; OpenAPI schema builds (28 paths).
- L5 (decision): out of scope of this feature — real auth/JWT, pagination, seed CLI idempotency, `StrEnum` for `module_type`, frontend work, CI/Dockerfile/README.
- L6 (evidence, independent verifier `gentle-ai-verify`, report mxxfi8lq): S1/S2 and T1–T5 met. 56 passed (also with `-W error::DeprecationWarning`), ruff clean, alembic chain ends at `1b2c3d4e5f6a` with the expected ALTER COLUMN statements, 7 tables in metadata, 28 OpenAPI paths, HTTP probe confirmed 201/204/422 boundaries without storing rejected rows and engine dispose once. Advisories fixed afterwards: `VerbUpdate` max_length 30→25 (commit `fix(backend): align VerbUpdate max lengths with the model`) and durable contract tests in `backend/test/test_contract.py`. Unverified by the verifier: running the suite against the real workspace `.env` and local Postgres (it used sqlite overrides); the parent ran it green with the real `.env`.
- L7: Necesito que corrijas los errores de ramas, al hacer push hazlo en main no crees otra rama para evitar conflictos
- L8 (evidence): `main` merged `origin/main` (one new commit `a817a6a Actualizar backend_style.md`, only `skill/backend_style.md`) as `47cdc3c` without conflicts. `main` pushed to `origin/main`; remote and local `chore/backend-modernization` deleted.
