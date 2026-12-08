# Interview guide

**Why combine frontend and API on one service?** A single deploy keeps hosting simple, serves the SPA and API on the same origin, and makes the HTTP-only cookie straightforward to manage.

**What makes visualizers repeatable?** Inputs produce ordered snapshots containing values, active elements and an explanation. Playback and navigation index those snapshots. Tests compare sorting results, traversal orders, scheduling and eviction behavior against expected cases.

**How is generated content constrained?** Gemini returns JSON that must match Pydantic schemas. Diagram nodes and edges are validated independently of rendering. Labels become SVG text nodes and code examples are displayed as text.

**How does the app protect private data?** JWTs identify database users. Every private lookup applies the user ID or checks the owning conversation. Passwords are hashed with Argon2, and the server reads the current role to validate administrator operations.

**What would need to change for a public launch?** Add email verification and recovery, durable cross-process rate limiting, richer curriculum, abuse monitoring and retention controls. Test the chosen Gemini model and hosted database through the complete production deployment.
