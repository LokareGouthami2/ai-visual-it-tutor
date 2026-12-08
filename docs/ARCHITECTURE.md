# Architecture

The release is a single HTTP service. FastAPI serves the compiled React frontend, routes API calls and connects to PostgreSQL. Vite proxies the same API during development, keeping requests same-origin. SQLite is available for local demos.

```mermaid
flowchart LR
    Browser[React and SVG] --> HTTP[FastAPI web service]
    Browser --> Sim[Deterministic JavaScript simulations]
    HTTP --> Auth[Argon2 and JWT cookies]
    HTTP --> Data[(PostgreSQL or development SQLite)]
    HTTP --> Schema[Pydantic output validation]
    Schema --> Gemini[Google Gemini REST API]
```

## Data flow

- SQLAlchemy builds parameterized queries. Private reads and writes use the authenticated user ID, and administrator routes resolve the current database role.
- Registration hashes passwords with Argon2. An eight-hour JWT uses an HttpOnly cookie, with Secure enabled in production. A password change invalidates previous JWTs.
- Each Gemini request reserves daily quota before the outbound call. Lesson cache entries are scoped to their originating account. In-flight requests and IP request limits are tracked in the process. Gemini receives the question and recent turn context, and the app caches only first-turn successful lessons.
- Generated diagrams use a constrained node and edge graph. React renders labels as SVG text. The renderer receives data and performs no JavaScript or HTML evaluation.
- The Python playground runs Skulpt in a disposable browser worker inside a sandboxed iframe with an opaque origin and a network-restricting CSP. The editor limits source, input, output and run duration. Two guided traces remain available separately.
- Quiz answer keys stay on the backend until submission. The backend scores the attempt and commits result rows in one transaction. Generated questions belong to the generating student.
