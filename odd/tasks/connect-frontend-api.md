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
- L4 (evidence): synonyms seeds committed `eba6a62` (pages 46-50, 305 rows, `.txt` deleted); `api.ts` + this doc committed `7943983`.
- L5 (evidence, T7): `npx tsc -b --pretty false` exit 0; `npx eslint src/pages/{verbs,synonyms,sayings,countries}` 0 errors each; `npm run build` exit 0 (1795 modules). Pre-existing lint errors remain outside scope in `src/components/StudyShared.tsx` and `src/pages/idioms/hooks.ts` (34 errors, untouched).
- L6 (evidence, T7 API smoke against the local Postgres): vocabulary 30 pages / 2938 items, verbs 7 / 211, synonyms 5 / 305, idioms 4 / 265 (seeded during this task from the existing `seed/idioms` scripts), sayings and countries `GET /pages/{module}` → 404 so their modules show the empty state until lists are provided. All item endpoints returned 200 for every existing page.
