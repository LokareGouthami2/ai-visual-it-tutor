# Deployment guide

The Render Blueprint configures one Free Docker web service with manual deploys, a generated JWT secret and an external PostgreSQL connection. It has been checked against Render's public Blueprint schema.

1. After approval, publish the isolated monorepo to the intended GitHub repository and create a Render Blueprint from that repository.
2. Use a dedicated Neon Free database. Set `DATABASE_URL` to its TLS-enabled PostgreSQL connection string, including `sslmode=require`.
3. Leave `GEMINI_API_KEY` unset for a demo. To enable live Gemini, add the credential through Render's environment settings and verify the model and project quota in Google AI Studio.
4. Deploy and inspect `/api/health`. The container runs Alembic before it starts Uvicorn at the host-provided `PORT`. After the first launch, register the owner account and assign the administrator role from a separate authorized shell connected to that database.
5. Verify registration, student data isolation, one visualizer, a quiz submission and an AI response if configured.

| Variable | Use |
| --- | --- |
| `APP_ENV` | Set to `production` for hosted deploys. Requires PostgreSQL and enables Secure cookies |
| `DATABASE_URL` | Required for production. Local development defaults to SQLite |
| `JWT_SECRET` | Required in production, at least 32 random characters. Render Blueprint generates it |
| `GEMINI_API_KEY` | Optional, enables live lessons and quiz generation |
| `GEMINI_MODEL` | Configurable. Defaults to `gemini-3.5-flash-lite` |
| `AI_DAILY_LIMIT` | Daily per-account Gemini requests, counting lessons and quizzes. Defaults to 15 |
| `GUEST_AI_DAILY_LIMIT` | Shared daily guest Gemini calls per app process. Defaults to 30. Set to 0 to disable guest live calls |
| `PORT` | Supplied by hosting. Defaults to 3000 in the startup script |

Render Free has 512 MB of RAM, idles after 15 minutes and uses an ephemeral filesystem. Free instance hours, bandwidth and build minutes are workspace-level allowances. Check the workspace billing settings before enabling builds or connecting payment details. Neon lists Free quotas on its plans page. Google lists Gemini 3.5 Flash-Lite text input and output as Free Tier eligible, subject to project quotas and usage terms. Free Tier content can be used to improve Google products. Verify that the selected Google project and Neon account meet the intended data handling and budget requirements. The Free configuration is suitable for portfolio and client demonstrations. [Render Free](https://render.com/docs/free) · [Neon plans](https://neon.com/docs/introduction/plans) · [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing)
