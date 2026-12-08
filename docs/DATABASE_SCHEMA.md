# Database schema

Alembic is the schema authority. Revisions support a clean installation and migration from the initial schema to private generated quizzes. Table definitions and column types are in `backend/app/db.py`.

| Domain | Tables |
| --- | --- |
| Identity | users, user_preferences |
| Curriculum | subjects, topics, lessons, visualizations |
| Progress | lesson_progress, learning_activity |
| Tutor | tutor_conversations, tutor_messages, ai_usage_logs |
| Assessment | quizzes, quiz_questions, quiz_attempts, quiz_answers |
| Notebook | bookmarks, notes |
| Roadmaps | roadmaps, roadmap_modules, roadmap_progress |

All tables contain primary keys and creation and update timestamps. Foreign-key lookups use indexes, and database uniqueness protects email, topic slugs, progress per student and topic, saved targets per student and kind, quiz answers per attempt and question, and roadmap completion per student and module. Ownership lives on users' records and conversation parents. The nullable quiz owner marks built-in quizzes as public and other quizzes as private. The application enforces ownership when selecting or modifying data.
