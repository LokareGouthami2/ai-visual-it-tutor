# API documentation

Interactive OpenAPI documentation is at `/api/docs`. The schema is served at `/api/openapi.json`. JSON errors use the FastAPI `detail` field. Browser clients use the same-origin session cookie.

| Area | Routes | Access |
| --- | --- | --- |
| Health | `GET /api/health` | Public |
| Accounts | `POST /api/auth/register`, `/login`, `/logout`; `GET/PATCH /api/me`; `POST /api/me/password` | Account operations use a session |
| Curriculum | `GET /api/subjects`, `/api/lessons/{slug}`, `/api/visualizations` | Public |
| Learning record | `GET /api/dashboard`; `PUT /api/progress/{slug}` | Signed in |
| Tutor | `POST /api/tutor`; `GET /api/tutor/conversations` and `/{conversation_id}` | Guest demo or signed-in conversation history |
| Practice | `GET /api/quiz`; `POST /api/quiz/submit`, `/api/quiz/generate` | Built-in questions public. Live generation and saved attempts use a session |
| Roadmaps | `GET /api/roadmaps`; `PUT /api/roadmaps/modules/{module_id}` | Public browsing and signed-in progress |
| Notebook | `GET/POST /api/notes`, `PUT/DELETE /api/notes/{id}`; `GET/POST /api/bookmarks`, `DELETE /api/bookmarks/{id}` | Owner only |
| Administration | `GET /api/admin`; `PUT /api/admin/users/{id}/role`, `/subjects/{id}`, `/lessons/{slug}`, `/questions/{slug}` | Administrator only |

Tutor responses supply `source`, `lesson`, `notice` and `conversation_id`. The validated concept diagram is an optional field of a lesson. Quiz submission accepts a map of question IDs to zero-based option indices. An unanswered question can be represented as `-1`.
