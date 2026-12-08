# AI Visual IT Tutor

**A product by Ananta Bodha Tech** · Developed by Gouthami Lokare · GitHub: LokareGouthami2

Learn computer science by stepping through algorithms, inspecting data structures and practicing concepts. Guest mode includes the curriculum, Visual Lab, sample quizzes, a browser-based Python playground and two guided traces and a labeled tutor demonstration. Student accounts add saved progress, notes and bookmarks. With a Gemini key configured, guests and signed-in students can request structured lessons and concept diagrams. Signed-in students can generate practice quizzes.

## Quick start

Requires Python 3.12+ and Node.js 24 (Node.js 22.12+ also supports this Vite release). From this directory:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
npm ci --prefix frontend
npm run build --prefix frontend
sh scripts/start.sh
```

Open http://localhost:3000. The startup script applies migrations first. With no configuration the app uses SQLite, generates a temporary local JWT secret, and runs in demo mode. Add a persistent local secret to `.env` to retain sessions across restarts.

## Project map

| Path | Contents |
| --- | --- |
| `frontend/src/` | React routes, custom CSS, deterministic simulations and SVG visualizations |
| `frontend/public/assets/backgrounds/` | Legacy licensed WebP photographs |
| `backend/app/` | FastAPI, Pydantic schemas, SQLAlchemy tables, seed data and Gemini client |
| `backend/migrations/` | Alembic revisions |
| `backend/tests/` | API, persistence, authorization and migration checks |
| `docs/` | Setup, architecture, deployment, demo, screenshots and test evidence |
| `scripts/` | Startup, administrator setup and visualizer configuration synchronization |

## Documentation

- [Local setup](docs/LOCAL_SETUP.md) and [deployment](docs/DEPLOYMENT_GUIDE.md)
- [Architecture](docs/ARCHITECTURE.md), [API](docs/API_DOCUMENTATION.md) and [database](docs/DATABASE_SCHEMA.md)
- [Client demo](docs/CLIENT_DEMO_GUIDE.md), [project explanation](docs/PROJECT_EXPLANATION.md) and [interview guide](docs/INTERVIEW_GUIDE.md)
- [Test report](docs/TEST_REPORT.md) and [asset licenses](docs/ASSET_LICENSES.md)

Code is MIT-licensed. Photo and font licenses are listed separately.
