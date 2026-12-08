import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import (
    JSON,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    UniqueConstraint,
    create_engine,
    func,
)
from sqlalchemy.orm import sessionmaker

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")
url = os.getenv("DATABASE_URL") or f"sqlite:///{ROOT / 'development.db'}"
if url.startswith(("postgres://", "postgresql://")):
    url = "postgresql+psycopg://" + url.split("://", 1)[1]
engine = create_engine(url, pool_pre_ping=True)
if engine.dialect.name == "sqlite":
    from sqlalchemy import event

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _):
        connection.execute("PRAGMA foreign_keys=ON")


Session = sessionmaker(engine)
meta = MetaData()


def table(name, *columns, unique=()):
    constraints = [UniqueConstraint(*unique, name=f"uq_{name}_key")] if unique else []
    return Table(
        name,
        meta,
        Column("id", Integer, primary_key=True),
        *columns,
        Column(
            "created_at",
            DateTime(timezone=True),
            server_default=func.now(),
            nullable=False,
        ),
        Column(
            "updated_at",
            DateTime(timezone=True),
            server_default=func.now(),
            onupdate=func.now(),
            nullable=False,
        ),
        *constraints,
    )


def key(name, target, **kwargs):
    return Column(
        name,
        ForeignKey(target, ondelete="CASCADE"),
        nullable=False,
        index=True,
        **kwargs,
    )


def text(name, size=160, **kwargs):
    return Column(name, String(size), nullable=False, **kwargs)


users = table(
    "users",
    text("email", 254, unique=True),
    text("name"),
    text("password_hash", 512),
    text("role", 20, default="student"),
)
preferences = table(
    "user_preferences",
    key("user_id", "users.id", unique=True),
    Column("daily_goal", Integer, nullable=False, default=1),
)
subjects = table(
    "subjects", text("name", unique=True), Column("position", Integer, nullable=False)
)
topics = table(
    "topics",
    key("subject_id", "subjects.id"),
    text("slug", unique=True),
    text("title"),
    Column("summary", Text, nullable=False),
    Column("position", Integer, nullable=False),
)
lessons = table(
    "lessons",
    key("topic_id", "topics.id", unique=True),
    Column("content", Text, nullable=False),
)
progress = table(
    "lesson_progress",
    key("user_id", "users.id"),
    key("topic_id", "topics.id"),
    text("state", 20),
    unique=("user_id", "topic_id"),
)
conversations = table(
    "tutor_conversations", key("user_id", "users.id"), text("title"), text("mode", 40)
)
messages = table(
    "tutor_messages",
    key("conversation_id", "tutor_conversations.id"),
    text("role", 12),
    Column("content", JSON, nullable=False),
)
visualizations = table(
    "visualizations",
    text("slug", unique=True),
    Column("configuration", JSON, nullable=False),
)
quizzes = table(
    "quizzes",
    text("name", unique=True),
    Column(
        "owner_id",
        ForeignKey("users.id", name="fk_quizzes_owner", ondelete="CASCADE"),
        index=True,
    ),
)
questions = table(
    "quiz_questions",
    key("quiz_id", "quizzes.id"),
    text("slug", unique=True),
    Column("content", JSON, nullable=False),
)
attempts = table(
    "quiz_attempts",
    key("user_id", "users.id"),
    key("quiz_id", "quizzes.id"),
    Column("score", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("seconds", Integer, nullable=False),
)
answers = table(
    "quiz_answers",
    key("attempt_id", "quiz_attempts.id"),
    key("question_id", "quiz_questions.id"),
    Column("choice", Integer, nullable=False),
    Column("correct", Integer, nullable=False),
    unique=("attempt_id", "question_id"),
)
bookmarks = table(
    "bookmarks",
    key("user_id", "users.id"),
    text("kind", 20),
    text("target", 160),
    Column("content", JSON),
    unique=("user_id", "kind", "target"),
)
notes = table(
    "notes",
    key("user_id", "users.id"),
    text("title"),
    text("subject"),
    Column("body", Text, nullable=False),
)
roadmaps = table("roadmaps", text("name", unique=True))
modules = table(
    "roadmap_modules",
    key("roadmap_id", "roadmaps.id"),
    key("topic_id", "topics.id"),
    Column("position", Integer, nullable=False),
    unique=("roadmap_id", "position"),
)
roadmap_progress = table(
    "roadmap_progress",
    key("user_id", "users.id"),
    key("module_id", "roadmap_modules.id"),
    unique=("user_id", "module_id"),
)
activity = table(
    "learning_activity", key("user_id", "users.id"), text("event", 30), text("target")
)
ai_logs = table(
    "ai_usage_logs", key("user_id", "users.id"), text("status", 50), text("model", 128)
)
