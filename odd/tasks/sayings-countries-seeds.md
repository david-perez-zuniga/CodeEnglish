# Sayings and countries seeds, schema widening and frontend lint cleanup

Scope: `backend/seed/sayings/`, `backend/seed/country-nationalities/`, `backend/alembic`, `backend/app`, `backend/test`, and two frontend files. Delivered on `main`.

## Specs

- **S1** (user, verbatim):
  > Ya están las listas de sayings y countries, puedes armar los seed. Luego procede a dejar limpio los 34 errores de lint y recuerda conectarlos con la API si estos no están conectados
- **S2** (standing user rule): the `.txt` source lists are deleted after generating the seeds and are not committed.

## Tasks

- T1 (S1) — Widen `sayings.saying` 45 → 100 and `countries.country/adjective/person` 30 → 60 (Alembic migration, models `md_Sayings`/`md_Countries`, schemas `sch_saying`/`sch_country`) with regression tests for the new limits, because the user's lists contain values longer than the current columns (saying 47 chars, country 37, person 42). Route: inline.
- T2 (S1, S2) — Generate `backend/seed/sayings/sayings_seed_page{51..54}.py` (88 sayings; `example` stays `""` because the lists only carry saying and meaning), verify, delete the `.txt`. Route: inline.
- T3 (S1, S2) — Generate `backend/seed/country-nationalities/countries_seed_page{56..62}.py` (227 entries), verify, delete the `.txt`. Route: inline.
- T4 (S1) — Fix the 34 pre-existing ESLint errors in `frontend/src/components/StudyShared.tsx` and `frontend/src/pages/idioms/hooks.ts` without changing behavior. Route: writer.
- T5 (S1) — Apply the new seeds to the local Postgres, smoke-check the API for sayings and countries (`/pages/{module}` + items by page id), confirm the sayings and countries modules are already connected to the API (commits `47a760c`, `a60dfcb`), run the gates (`ruff check .`, `pytest test -q`, `tsc -b`, `eslint src`, `npm run build`) and push on `main`. Route: inline.

## Log

- L1: Ya están las listas de sayings y countries, puedes armar los seed. Luego procede a dejar limpio los 34 errores de lint y recuerda conectarlos con la API si estos no están conectados
- L2 (evidence): the lists live in `backend/seed/sayings/words-sayings-page51..54.txt` (flat `{"Saying": "Meaning"}`) and `backend/seed/country-nationalities/word-country-nationalities-page56..62.txt` (`{"Country": {"adjective": ..., "person": ...}}`).
- L3 (evidence): overflow against current columns — sayings: `(to) pass the buck or (to) shift responsibility` (47) and `(to) be between the devil and the deep blue sea` (47) vs `String(45)`; countries: `Burkina burma (official name myanmar)` (37), `Korea see north korea, south korea` (34), `United states of american (usa)` (31) vs `String(30)` country; `Trinidadian tobagan / tobagonian` (32) adjective; `A dutchman, a dutchwoman, ora netherlander` (42) and `A trinidadian tobagan / tobagonian` (34) person.
- L4 (evidence): T1 migration `a2f9c1d7e4b0` (sayings.saying 45→100, countries.country/adjective/person 30→60) verified with `alembic upgrade head --sql`; tests 62 passed (2 new limit tests). The local dev Postgres was created with `Base.metadata.create_all` (no `alembic_version` table), so the same four `ALTER COLUMN` statements were applied directly to it before seeding.
- L5 (evidence): T2 sayings 4 pages (51–54) / 88 rows; T3 countries 7 pages (56–62) / 227 rows; both verified on scratch sqlite (idempotent) and applied to the local Postgres; API smoke returns 200 for every page id (sample saying `At your service`, sample country `Afghanistan / Afghan / An afghan`); `example` is `""` for sayings because the lists only carry saying + meaning; `.txt` sources deleted (`find seed -name '*.txt'` → 0).
- L6 (evidence): T4 `npx eslint src` exit 0 with 0 problems (before: 34 errors in `StudyShared.tsx` + `idioms/hooks.ts`), `npx tsc -b` and `npm run build` exit 0; `StudyShared.tsx` keeps a file-level `react-refresh/only-export-components` disable (the file intentionally mixes components and styled exports).
- L7 (data notes, untouched): a few country keys read like cross-references or merged rows (`Burkina burma (official name myanmar)`, `Korea see north korea, south korea`, `Netherlands, the (see holland)`), and page 62's Japan row has the Spanish `Japón` in the `adjective` field.
