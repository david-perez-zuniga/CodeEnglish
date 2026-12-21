# Connect hardcoded frontend modules to the backend API + synonyms seeds

Scope: `backend/seed/synonyms/` and `frontend/src/pages/{verbs,synonyms,sayings,countries}/`, delivered on `main`.

## Specs

- **S1** (user, verbatim):
  > Si, conecta la API, ve conectando todo. Ya puse las word de synonyms están en backend/seed/synonyms puedes proceder con la creación de los seeds

## Tasks

- T1 (S1) — Generate `backend/seed/synonyms/synonyms_seed_page{46..50}.py` from the `.txt` lists, verify, apply to the local database, delete the `.txt` sources (user rule: `.txt` source files are not committed). Route: inline. Commit: `feat(backend): add synonym seed scripts for pages 46-50`.
- T2 (S1) — Add `verbs`, `synonyms`, `sayings`, `countries` endpoints to `frontend/src/utils/api.ts`. Route: inline. Commit: `chore(frontend): add API endpoints for verbs, synonyms, sayings and countries`.
- T3 (S1) — Connect `frontend/src/pages/verbs` to the API: pages from `/pages/verbs`, vocabulary from `/verbs/{page_id}`, no hardcoded verbs. Route: writer. Commit: `feat(frontend): load verbs pages from the API`.
- T4 (S1) — Connect `frontend/src/pages/synonyms` to the API: pages from `/pages/synonyms`, items from `/synonyms/{page_id}`, no hardcoded synonyms. Route: writer. Commit: `feat(frontend): load synonyms pages from the API`.
- T5 (S1) — Connect `frontend/src/pages/sayings` to the API: pages from `/pages/sayings`, items from `/saying/{page_id}`, no hardcoded sayings. Route: writer. Commit: `feat(frontend): load sayings pages from the API`.
- T6 (S1) — Connect `frontend/src/pages/countries` to the API: pages from `/pages/countries`, items from `/country/{page_id}`, no hardcoded countries. Route: writer. Commit: `feat(frontend): load countries pages from the API`.
- T7 (S1) — Verify: `npx tsc -b`, `npx eslint src`, `npm run build`, backend `ruff check .` and `pytest test -q`, API smoke check of `/pages/{module}` and item endpoints for each module with seeded data. Route: inline.

## Log

- L1: Si, conecta la API, ve conectando todo. Ya puse las word de synonyms están en backend/seed/synonyms puedes proceder con la creación de los seeds
- L2 (constraint): the synonym `.txt` files are deleted after generating the seeds and are not committed.
- L3 (evidence): `GET /pages/{module}` returns `{id, page_number, module_type, subtitle}`; item endpoints take the page **primary key id** (`/verbs/{page_id}`, `/synonyms/{page_id}`, `/saying/{page_id}`, `/country/{page_id}`), the same contract the vocabulary and idioms modules already follow.
