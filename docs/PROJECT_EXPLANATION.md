# Project explanation

AI Visual IT Tutor connects lesson introductions, interactive simulations, guided roadmaps and practice results in one learning experience. The Visual Lab covers 26 simulations and explorers. The catalog covers 59 topics grouped into eight areas, with worked lessons for selected foundational topics. The built-in quiz bank starts with five questions across five formats.

## Implementation checklist

- [x] Illustrated landing and subject views, theme, mobile and reduced motion
- [x] Student registration, login, logout, profile and role checks
- [x] Schema migrations, curriculum and activity-driven dashboard
- [x] Structured tutor, validated diagrams and labeled demo content
- [x] Deterministic Visual Lab, Python playground and two guided traces
- [x] Built-in and generated quizzes, roadmaps, notes and bookmarks
- [x] Administrative counts, role assignment, subject ordering and content editing
- [x] Browser, API, migration and algorithm checks
- [x] Render Blueprint and deployment documentation
- [ ] Confirm live Gemini using a valid credential
- [ ] Validate hosted behavior after the owner authorizes deployment

## Scope and limitations

- Most catalog entries are concise introductions. Eight include fully worked examples. The built-in bank has five sample questions, and dedicated subject-wide quiz packs would need more content.
- The Python playground supports browser-compatible Python 3 syntax with standard input, output and errors. It does not install packages or provide the full CPython standard library. The two read-only guided traces remain separate from the editor.
- Concept diagram categories share one SVG layout and differ through the data and labels. Export is SVG. Notes use the browser's Print / Save as PDF workflow.
- Dashboard recommendations prioritize missed built-in quiz topics and otherwise use curriculum order. Roadmap module completion enforces the preceding module, and time estimates are fixed at 30 minutes per module.
- Administration supports viewing usage, managing existing users' roles and modifying seeded content. Creating catalog entries, formal publication review, account recovery, email verification, and large-scale analytics are outside the current implementation.
- A single runtime owns the in-process throttles, cache and duplicate-request guard. Hosted account registration should be evaluated for abuse and privacy requirements before public launch.
