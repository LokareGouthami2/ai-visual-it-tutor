# Local setup

Follow the quick start in the repository README. `.env.example` documents available overrides. Run database and dependency commands from the project root.

For hot reload after migrations:

```sh
. .venv/bin/activate
alembic -c backend/alembic.ini upgrade head
uvicorn app.main:app --app-dir backend --reload --port 8000
```

In a second terminal run `npm run dev --prefix frontend` and open Vite's printed URL. Port 8000 is a local development example. On managed Cloud environments that reserve 8000, use `sh scripts/start.sh` on the configured port instead.

Set `DATABASE_URL` before running migrations to select local PostgreSQL. Create a dedicated database and use a PostgreSQL role with migration privileges. Use a stable, randomly generated `JWT_SECRET` of 32 characters or more to preserve sessions across restarts.

Create the initial administrator by registering the account normally and then running this command from a shell authorized to access the target database:

```sh
PYTHONPATH=backend python scripts/set_admin.py your-account@example.com
```

Run `node scripts/sync-visualizers.mjs` after changing supported visualizer metadata. For an existing dataset, apply metadata changes through a migration.
