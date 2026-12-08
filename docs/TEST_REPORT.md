# Test report

Executed on 8 December 2026 in the isolated Cloud workspace.

| Check | Result |
| --- | --- |
| Vite production build | Passed |
| JavaScript simulation suite | 36 passed |
| Chromium desktop and mobile | Passed. Verified theme persistence, pointer parallax, reduced motion, mobile menu, Visual Lab controls, tutor SVG export and demo quiz scoring |
| Chromium signed-in flow | Passed on a disposable instance. Verified registration, completion, bookmarking, note creation and sign-out |
| Docker build and smoke test | Passed with the Cloud proxy CA mounted as a build secret in a temporary Dockerfile. The non-root demo container served the health endpoint and the frontend |
| FastAPI suite with SQLite | 7 passed |
| FastAPI suite with PostgreSQL | 7 passed on local PostgreSQL 19.0 |
| Alembic migration and rollback | Verified on both engines. Existing quiz questions survived the owner-column upgrade |
| Alembic metadata check | No new upgrade operations detected |
| Render Blueprint schema | Passed current public JSON Schema |
| Frontend production dependency audit | npm reported zero known vulnerabilities |
| Gemini integration tests | Mocked upstream success, invalid JSON shape, timeout, rate limit, follow-up context and private quiz generation. A live call requires a valid Gemini credential |

## Reproduce

```sh
. .venv/bin/activate
PYTHONPATH=backend pytest -q backend/tests
npm test --prefix frontend
npm run build --prefix frontend
alembic -c backend/alembic.ini check
```

To run the PostgreSQL suite, set `AVIT_TEST_DATABASE_URL` to an empty, disposable database. The tests refuse an existing schema and tear down the test schema when they finish. The SQLite suite uses a temporary file.

For browser checks, run the built app and then run:

```sh
cd frontend
node browser-checks.mjs
```

Set `CHROMIUM_PATH` for a different executable location. To include registration, lesson completion, bookmarking and note creation, point `TEST_BASE_URL` at a disposable app instance and set `AVIT_BROWSER_MUTATIONS=1`. Chromium checks save desktop, mobile and lab screenshots under `docs/screenshots/`.

Tooling emitted a FastAPI test-client transport deprecation warning and Vite emitted bundled React Router directive warnings. The checks completed successfully.
