import os
import secrets
import threading
import time
from collections import OrderedDict, defaultdict, deque
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Annotated, Literal

import httpx
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field, StringConstraints
from sqlalchemy import delete, func, insert, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import db
from .seed import seed
from .tutor import GeneratedQuestion, Modes, demo, generate, generate_quiz, model_name

production = os.getenv("APP_ENV") == "production"
secret = os.getenv("JWT_SECRET") or (
    secrets.token_urlsafe(48) if not production else ""
)
if len(secret) < 32:
    raise RuntimeError("JWT_SECRET must contain at least 32 characters")
if production and db.engine.dialect.name != "postgresql":
    raise RuntimeError("Production requires PostgreSQL")

hasher = PasswordHasher()
dummy_hash = hasher.hash("unused-dummy-password")
COOKIE = "avit_session"
guard = threading.Lock()
buckets = defaultdict(deque)
cache = OrderedDict()
inflight = set()
guest_ai_usage = {}
GUEST_AI_LIMIT = max(0, int(os.getenv("GUEST_AI_DAILY_LIMIT", "30")))
AI_LIMIT = max(1, int(os.getenv("AI_DAILY_LIMIT", "15")))


@asynccontextmanager
async def lifespan(_app):
    seed()
    yield


app = FastAPI(
    title="AI Visual IT Tutor API",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)


@app.middleware("http")
async def response_headers(request, call_next):
    if request.method in {"POST", "PUT", "PATCH", "DELETE"} and request.headers.get(
        "sec-fetch-site"
    ) in {"cross-site", "same-site"}:
        return JSONResponse({"detail": "Cross-site request rejected"}, 403)
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"
    if not request.url.path.startswith("/api/"):
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'"
        )
    if request.url.path == "/python/sandbox.html":
        del response.headers["X-Frame-Options"]
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; script-src 'self' blob: 'unsafe-eval'; worker-src blob:; "
            "connect-src 'none'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'"
        )
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


def session():
    with db.Session() as s:
        yield s


Database = Annotated[Session, Depends(session)]
Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)
]
Password = Annotated[str, StringConstraints(min_length=10, max_length=128)]
Email = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        to_lower=True,
        max_length=254,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
    ),
]


def rate(request, group, limit):
    owner = request.client.host if request.client else "unknown"
    now = time.monotonic()
    with guard:
        if len(buckets) >= 4096:
            stale = [
                key
                for key, entries in buckets.items()
                if not entries or now - entries[-1] > 60
            ]
            for key in stale:
                del buckets[key]
            if len(buckets) >= 4096 and (group, owner) not in buckets:
                raise HTTPException(429, "Try again in a minute")
        entries = buckets[(group, owner)]
        while entries and now - entries[0] > 60:
            entries.popleft()
        if len(entries) >= limit:
            raise HTTPException(429, "Try again in a minute")
        entries.append(now)


def row(s, statement):
    return s.execute(statement).mappings().first()


def rows(s, statement):
    return [dict(result) for result in s.execute(statement).mappings()]


def public(user):
    return {key: user[key] for key in ("id", "name", "email", "role")}


def optional_user(request: Request, s: Database):
    token = request.cookies.get(COOKIE)
    try:
        claims = jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            audience="avit",
            options={"require": ["exp", "sub", "ver"]},
        )
        user = row(s, select(db.users).where(db.users.c.id == int(claims["sub"])))
        if user and secrets.compare_digest(
            claims["ver"], password_version(user["password_hash"])
        ):
            return user
    except (jwt.InvalidTokenError, TypeError, ValueError):
        pass
    return None


def current_user(user=Depends(optional_user)):
    if not user:
        raise HTTPException(401, "Sign in to continue")
    return user


def admin_user(user=Depends(current_user)):
    if user["role"] != "administrator":
        raise HTTPException(403, "Administrator permission required")
    return user


def password_version(digest):
    import hashlib

    return hashlib.sha256(digest.encode()).hexdigest()[:24]


def issue(response, user):
    token = jwt.encode(
        {
            "sub": str(user["id"]),
            "ver": password_version(user["password_hash"]),
            "aud": "avit",
            "exp": datetime.now(UTC) + timedelta(hours=8),
        },
        secret,
        algorithm="HS256",
    )
    response.set_cookie(
        COOKIE, token, max_age=28800, httponly=True, secure=production, samesite="lax"
    )
    return public(user)


def matches(digest, password):
    try:
        return hasher.verify(digest, password)
    except VerificationError:
        return False


class Login(BaseModel):
    email: Email
    password: Password


class Registration(Login):
    name: Name


class Profile(BaseModel):
    name: Name
    daily_goal: int = Field(ge=1, le=20)


class ChangePassword(BaseModel):
    current: Password
    replacement: Password


@app.get("/api/health", tags=["Health"])
def health(s: Database):
    s.execute(select(1))
    return {"status": "ok"}


@app.post("/api/auth/register", status_code=201, tags=["Accounts"])
def register(data: Registration, request: Request, response: Response, s: Database):
    rate(request, "auth", 12)
    values = {
        "email": data.email,
        "name": data.name,
        "role": "student",
        "password_hash": hasher.hash(data.password),
    }
    try:
        user_id = s.execute(insert(db.users).values(**values)).inserted_primary_key[0]
        s.execute(insert(db.preferences).values(user_id=user_id, daily_goal=1))
        s.commit()
    except IntegrityError:
        raise HTTPException(409, "An account already uses this email") from None
    return issue(response, dict(id=user_id, **values))


@app.post("/api/auth/login", tags=["Accounts"])
def login(data: Login, request: Request, response: Response, s: Database):
    rate(request, "auth", 12)
    user = row(s, select(db.users).where(db.users.c.email == data.email))
    verified = matches(user["password_hash"] if user else dummy_hash, data.password)
    if not user or not verified:
        raise HTTPException(401, "Invalid email or password")
    return issue(response, user)


@app.post("/api/auth/logout", tags=["Accounts"])
def logout(response: Response):
    response.delete_cookie(COOKIE, secure=production, samesite="lax", httponly=True)
    return {"status": "ok"}


@app.get("/api/me", tags=["Accounts"])
def me(s: Database, user=Depends(current_user)):
    goal = s.scalar(
        select(db.preferences.c.daily_goal).where(
            db.preferences.c.user_id == user["id"]
        )
    )
    return dict(public(user), daily_goal=goal or 1)


@app.patch("/api/me", tags=["Accounts"])
def profile(data: Profile, s: Database, user=Depends(current_user)):
    s.execute(
        update(db.users).where(db.users.c.id == user["id"]).values(name=data.name)
    )
    s.execute(
        update(db.preferences)
        .where(db.preferences.c.user_id == user["id"])
        .values(daily_goal=data.daily_goal)
    )
    s.commit()
    return public(user) | data.model_dump()


@app.post("/api/me/password", tags=["Accounts"])
def change_password(
    data: ChangePassword,
    request: Request,
    response: Response,
    s: Database,
    user=Depends(current_user),
):
    rate(request, "auth", 12)
    if not matches(user["password_hash"], data.current):
        raise HTTPException(400, "Current password is incorrect")
    digest = hasher.hash(data.replacement)
    s.execute(
        update(db.users).where(db.users.c.id == user["id"]).values(password_hash=digest)
    )
    s.commit()
    return issue(response, dict(user, password_hash=digest))


@app.get("/api/visualizations", tags=["Curriculum"])
def visualizations(s: Database):
    return list(
        s.scalars(
            select(db.visualizations.c.configuration).order_by(db.visualizations.c.id)
        )
    )


@app.get("/api/subjects", tags=["Curriculum"])
def subjects(s: Database):
    catalog = rows(
        s,
        select(db.subjects.c.id, db.subjects.c.name).order_by(
            db.subjects.c.position, db.subjects.c.id
        ),
    )
    topics = rows(
        s,
        select(
            db.topics.c.subject_id,
            db.topics.c.slug.label("id"),
            db.topics.c.title,
            db.topics.c.summary,
        ).order_by(db.topics.c.position),
    )
    for subject in catalog:
        subject["topics"] = [
            {k: v for k, v in topic.items() if k != "subject_id"}
            for topic in topics
            if topic["subject_id"] == subject["id"]
        ]
    return catalog


@app.get("/api/lessons/{slug}", tags=["Curriculum"])
def lesson(slug: str, s: Database):
    result = row(
        s,
        select(
            db.topics.c.slug.label("id"),
            db.topics.c.title,
            db.topics.c.summary,
            db.lessons.c.content,
        )
        .join(db.lessons, db.lessons.c.topic_id == db.topics.c.id)
        .where(db.topics.c.slug == slug),
    )
    if not result:
        raise HTTPException(404, "Lesson not found")
    return dict(result)


def upsert(s, table, keys, values, updates=None):
    if db.engine.dialect.name == "sqlite":
        from sqlalchemy.dialects.sqlite import insert as dialect_insert
    else:
        from sqlalchemy.dialects.postgresql import insert as dialect_insert
    statement = dialect_insert(table).values(**values)
    if updates:
        statement = statement.on_conflict_do_update(
            index_elements=keys, set_=dict(updates, updated_at=func.now())
        )
    else:
        statement = statement.on_conflict_do_nothing(index_elements=keys)
    return s.execute(statement)


class Progress(BaseModel):
    state: Literal["studied", "completed"]


@app.put("/api/progress/{slug}", tags=["Learning record"])
def track(slug: str, data: Progress, s: Database, user=Depends(current_user)):
    topic_id = s.scalar(select(db.topics.c.id).where(db.topics.c.slug == slug))
    if topic_id is None:
        raise HTTPException(404, "Lesson not found")
    if data.state == "completed":
        upsert(
            s,
            db.progress,
            ["user_id", "topic_id"],
            dict(user_id=user["id"], topic_id=topic_id, state=data.state),
            {"state": data.state},
        )
    else:
        upsert(
            s,
            db.progress,
            ["user_id", "topic_id"],
            dict(user_id=user["id"], topic_id=topic_id, state=data.state),
        )
    s.execute(
        insert(db.activity).values(user_id=user["id"], event=data.state, target=slug)
    )
    s.commit()
    return {"status": "ok"}


@app.get("/api/dashboard", tags=["Learning record"])
def dashboard(s: Database, user=Depends(current_user)):
    uid = user["id"]
    return {
        "progress": rows(
            s,
            select(
                db.topics.c.slug,
                db.topics.c.title,
                db.subjects.c.name.label("subject"),
                db.progress.c.state,
                db.progress.c.updated_at,
            )
            .select_from(db.progress.join(db.topics).join(db.subjects))
            .where(db.progress.c.user_id == uid)
            .order_by(db.progress.c.updated_at.desc()),
        ),
        "attempts": rows(
            s,
            select(db.attempts)
            .where(db.attempts.c.user_id == uid)
            .order_by(db.attempts.c.id.desc())
            .limit(25),
        ),
        "activity": rows(
            s,
            select(db.activity.c.event, db.activity.c.created_at, db.activity.c.target)
            .where(
                db.activity.c.user_id == uid,
                db.activity.c.created_at >= datetime.now(UTC) - timedelta(days=29),
            )
            .order_by(db.activity.c.id.desc()),
        ),
        "weak": list(
            s.scalars(
                select(db.questions.c.slug)
                .select_from(db.answers.join(db.attempts).join(db.questions))
                .where(db.attempts.c.user_id == uid, db.answers.c.correct == 0)
                .distinct()
            )
        ),
    }


class Note(BaseModel):
    title: Name
    subject: Name
    body: str = Field(min_length=1, max_length=16000)


@app.get("/api/notes", tags=["Notebook"])
def list_notes(s: Database, user=Depends(current_user)):
    return rows(
        s,
        select(db.notes)
        .where(db.notes.c.user_id == user["id"])
        .order_by(db.notes.c.updated_at.desc()),
    )


@app.post("/api/notes", status_code=201, tags=["Notebook"])
def create_note(data: Note, s: Database, user=Depends(current_user)):
    note_id = s.execute(
        insert(db.notes).values(user_id=user["id"], **data.model_dump())
    ).inserted_primary_key[0]
    s.commit()
    return {"id": note_id}


@app.put("/api/notes/{note_id}", tags=["Notebook"])
def edit_note(note_id: int, data: Note, s: Database, user=Depends(current_user)):
    result = s.execute(
        update(db.notes)
        .where(db.notes.c.id == note_id, db.notes.c.user_id == user["id"])
        .values(**data.model_dump())
    )
    if not result.rowcount:
        raise HTTPException(404, "Note not found")
    s.commit()
    return {"id": note_id}


@app.delete("/api/notes/{note_id}", tags=["Notebook"])
def remove_note(note_id: int, s: Database, user=Depends(current_user)):
    result = s.execute(
        delete(db.notes).where(
            db.notes.c.id == note_id, db.notes.c.user_id == user["id"]
        )
    )
    if not result.rowcount:
        raise HTTPException(404, "Note not found")
    s.commit()
    return {"id": note_id}


class Bookmark(BaseModel):
    kind: Literal["lesson", "diagram"]
    target: Name
    content: dict | None = None


@app.get("/api/bookmarks", tags=["Notebook"])
def bookmarks(s: Database, user=Depends(current_user)):
    return rows(
        s,
        select(db.bookmarks)
        .where(db.bookmarks.c.user_id == user["id"])
        .order_by(db.bookmarks.c.id.desc()),
    )


@app.post("/api/bookmarks", tags=["Notebook"])
def save_bookmark(data: Bookmark, s: Database, user=Depends(current_user)):
    values = data.model_dump()
    if data.kind == "diagram":
        from pydantic import ValidationError

        from .tutor import Diagram

        try:
            values["content"] = Diagram.model_validate(data.content).model_dump()
        except ValidationError:
            raise HTTPException(422, "Invalid diagram") from None
    else:
        values["content"] = None
        if not s.scalar(select(db.topics.c.id).where(db.topics.c.slug == data.target)):
            raise HTTPException(404, "Lesson not found")
    upsert(
        s,
        db.bookmarks,
        ["user_id", "kind", "target"],
        dict(user_id=user["id"], **values),
        {"content": values["content"]},
    )
    s.commit()
    return {"status": "saved"}


@app.delete("/api/bookmarks/{bookmark_id}", tags=["Notebook"])
def remove_bookmark(bookmark_id: int, s: Database, user=Depends(current_user)):
    s.execute(
        delete(db.bookmarks).where(
            db.bookmarks.c.id == bookmark_id, db.bookmarks.c.user_id == user["id"]
        )
    )
    s.commit()
    return {"status": "ok"}


def public_question(payload):
    return {k: v for k, v in payload.items() if k not in {"answer", "explanation"}}


@app.get("/api/quiz", tags=["Practice"])
def quiz(s: Database):
    statement = (
        select(db.questions.c.content)
        .join(db.quizzes)
        .where(db.quizzes.c.owner_id.is_(None))
        .order_by(db.questions.c.id)
    )
    return [public_question(payload) for payload in s.scalars(statement)]


class QuizRequest(BaseModel):
    topic: Name
    difficulty: Literal["Beginner", "Intermediate", "Advanced"]


@app.post("/api/quiz/generate", tags=["Practice"])
def ai_quiz(
    data: QuizRequest, request: Request, s: Database, user=Depends(current_user)
):
    rate(request, "tutor", 15)
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(
            503,
            "Live quiz generation is unavailable. Try the built-in practice questions.",
        )
    uid = user["id"]
    model = model_name()
    request_key = (uid, "quiz", data.topic, data.difficulty)
    with guard:
        if request_key in inflight:
            raise HTTPException(409, "This quiz is already being generated")
        log_id = reserve_ai(s, uid, model)
        if log_id is None:
            raise HTTPException(429, "Your live tutor allowance is used for today.")
        inflight.add(request_key)
    status = "ok"
    try:
        generated = generate_quiz(data.topic, data.difficulty)
        nonce = secrets.token_hex(10)
        quiz_id = s.execute(
            insert(db.quizzes).values(name=f"Generated practice {nonce}", owner_id=uid)
        ).inserted_primary_key[0]
        questions = [
            {
                "id": f"{nonce}-{i}",
                "topic": data.topic,
                "difficulty": data.difficulty,
                **q.model_dump(),
            }
            for i, q in enumerate(generated.questions)
        ]
        s.execute(
            insert(db.questions),
            [dict(quiz_id=quiz_id, slug=q["id"], content=q) for q in questions],
        )
    except httpx.TimeoutException:
        status = "timeout"
        raise HTTPException(
            503, "Quiz generation timed out. Try again shortly."
        ) from None
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
        status = "invalid_or_unavailable"
        raise HTTPException(
            503, "The live tutor could not return a valid quiz."
        ) from None
    finally:
        with guard:
            inflight.discard(request_key)
        s.execute(
            update(db.ai_logs).where(db.ai_logs.c.id == log_id).values(status=status)
        )
        s.commit()
    return [public_question(q) for q in questions]


class Submission(BaseModel):
    answers: dict[Name, int] = Field(min_length=1, max_length=60)
    seconds: int = Field(ge=0, le=86400)


@app.post("/api/quiz/submit", tags=["Practice"])
def submit(data: Submission, s: Database, user=Depends(optional_user)):
    availability = db.quizzes.c.owner_id.is_(None)
    if user:
        availability = availability | (db.quizzes.c.owner_id == user["id"])
    selected = rows(
        s,
        select(db.questions)
        .join(db.quizzes)
        .where(db.questions.c.slug.in_(data.answers), availability),
    )
    if len(selected) != len(data.answers) or len({q["quiz_id"] for q in selected}) != 1:
        raise HTTPException(422, "Choose questions from one valid quiz")
    result = {}
    for q in selected:
        content = q["content"]
        choice = data.answers[q["slug"]]
        if not -1 <= choice < len(content["options"]):
            raise HTTPException(422, "Invalid answer choice")
        result[q["slug"]] = dict(
            correct=content["answer"] == choice,
            answer=content["answer"],
            explanation=content["explanation"],
        )
    score = sum(item["correct"] for item in result.values())
    if user:
        uid = user["id"]
        attempt = s.execute(
            insert(db.attempts).values(
                user_id=uid,
                quiz_id=selected[0]["quiz_id"],
                score=score,
                total=len(result),
                seconds=data.seconds,
            )
        ).inserted_primary_key[0]
        s.execute(
            insert(db.answers),
            [
                dict(
                    attempt_id=attempt,
                    question_id=q["id"],
                    choice=data.answers[q["slug"]],
                    correct=int(result[q["slug"]]["correct"]),
                )
                for q in selected
            ],
        )
        s.execute(
            insert(db.activity).values(user_id=uid, event="quiz", target=str(attempt))
        )
        s.commit()
    return {
        "score": score,
        "total": len(result),
        "results": result,
        "saved": bool(user),
    }


@app.get("/api/roadmaps", tags=["Roadmaps"])
def roadmaps(s: Database, user=Depends(optional_user)):
    paths = rows(s, select(db.roadmaps).order_by(db.roadmaps.c.id))
    modules = rows(
        s,
        select(
            db.modules.c.id,
            db.modules.c.roadmap_id,
            db.topics.c.slug,
            db.topics.c.title,
            db.topics.c.summary,
        )
        .select_from(db.modules.join(db.topics))
        .order_by(db.modules.c.position),
    )
    completed = (
        set(
            s.scalars(
                select(db.roadmap_progress.c.module_id).where(
                    db.roadmap_progress.c.user_id == user["id"]
                )
            )
        )
        if user
        else set()
    )
    for path in paths:
        path["modules"] = [
            dict(module, completed=module["id"] in completed, minutes=30)
            for module in modules
            if module["roadmap_id"] == path["id"]
        ]
    return paths


@app.put("/api/roadmaps/modules/{module_id}", tags=["Roadmaps"])
def complete_module(module_id: int, s: Database, user=Depends(current_user)):
    module = row(s, select(db.modules).where(db.modules.c.id == module_id))
    if not module:
        raise HTTPException(404, "Module not found")
    earlier = select(db.modules.c.id).where(
        db.modules.c.roadmap_id == module["roadmap_id"],
        db.modules.c.position < module["position"],
    )
    done = select(db.roadmap_progress.c.module_id).where(
        db.roadmap_progress.c.user_id == user["id"]
    )
    if s.scalar(earlier.where(db.modules.c.id.not_in(done)).limit(1)):
        raise HTTPException(409, "Complete the earlier modules first")
    upsert(
        s,
        db.roadmap_progress,
        ["user_id", "module_id"],
        dict(user_id=user["id"], module_id=module_id),
    )
    s.commit()
    return {"status": "ok"}


def reserve_ai(s, uid, model):
    today = datetime.now(UTC).replace(hour=0, minute=0, second=0, microsecond=0)
    s.execute(select(db.users.c.id).where(db.users.c.id == uid).with_for_update())
    used = s.scalar(
        select(func.count())
        .select_from(db.ai_logs)
        .where(db.ai_logs.c.user_id == uid, db.ai_logs.c.created_at >= today)
    )
    if used >= AI_LIMIT:
        s.rollback()
        return None
    log_id = s.execute(
        insert(db.ai_logs).values(user_id=uid, model=model, status="pending")
    ).inserted_primary_key[0]
    s.commit()
    return log_id


class TutorRequest(BaseModel):
    question: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=2, max_length=14000)
    ]
    mode: Modes = "Beginner"
    conversation_id: int | None = None


@app.get("/api/tutor/conversations", tags=["Tutor"])
def conversations(s: Database, user=Depends(current_user)):
    return rows(
        s,
        select(db.conversations)
        .where(db.conversations.c.user_id == user["id"])
        .order_by(db.conversations.c.id.desc())
        .limit(30),
    )


@app.get("/api/tutor/conversations/{conversation_id}", tags=["Tutor"])
def conversation(conversation_id: int, s: Database, user=Depends(current_user)):
    if not s.scalar(
        select(db.conversations.c.id).where(
            db.conversations.c.id == conversation_id,
            db.conversations.c.user_id == user["id"],
        )
    ):
        raise HTTPException(404, "Conversation not found")
    return rows(
        s,
        select(db.messages.c.role, db.messages.c.content)
        .where(db.messages.c.conversation_id == conversation_id)
        .order_by(db.messages.c.id),
    )


@app.get("/api/tutor/status", tags=["Tutor"])
def tutor_status():
    return {"live_configured": bool(os.getenv("GEMINI_API_KEY"))}


@app.post("/api/tutor", tags=["Tutor"])
def tutor(
    data: TutorRequest, request: Request, s: Database, user=Depends(optional_user)
):
    rate(request, "tutor", 15)
    history = []
    if data.conversation_id is not None:
        if not user:
            raise HTTPException(401, "Sign in to resume a conversation")
        messages = conversation(data.conversation_id, s, user)[-6:]
        for item in messages:
            content = item["content"]
            value = (
                content["question"]
                if item["role"] == "user"
                else content["lesson"].get("definition", "")
            )
            history.append(
                {
                    "role": "user" if item["role"] == "user" else "model",
                    "parts": [{"text": value}],
                }
            )
    reason = (
        "Live AI is currently unavailable. Here is what the built-in library can offer."
    )
    lesson = None
    source = "demo"
    if not user and os.getenv("GEMINI_API_KEY"):
        day = datetime.now(UTC).date()
        with guard:
            used = guest_ai_usage.get(day, 0)
            guest_ai_usage.clear()
            reserved = used < GUEST_AI_LIMIT
            guest_ai_usage[day] = used + int(reserved)
        if reserved:
            try:
                lesson = generate(data.question, data.mode, []).model_dump()
                source = "Gemini"
            except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
                reason = "Live AI is temporarily unavailable. Here is what the built-in library can offer."
        else:
            reason = "Today's guest AI allowance has been used. Built-in lessons are still available."
    if user and os.getenv("GEMINI_API_KEY"):
        uid = user["id"]
        model = model_name()
        cache_key = (uid, model, data.mode, data.question) if not history else None
        request_key = (uid, data.mode, data.question, data.conversation_id)
        log_id = None
        with guard:
            if cache_key and cache_key in cache:
                lesson, source = cache[cache_key], "Gemini"
                cache.move_to_end(cache_key)
            else:
                if request_key in inflight:
                    raise HTTPException(409, "This question is already being processed")
                log_id = reserve_ai(s, uid, model)
                if log_id is not None:
                    inflight.add(request_key)
                else:
                    reason = "Your live tutor allowance is used for today."
        if log_id is not None:
            status = "ok"
            try:
                lesson = generate(data.question, data.mode, history).model_dump()
                source = "Gemini"
            except httpx.TimeoutException:
                status, reason = (
                    "timeout",
                    "The live tutor timed out. Try again shortly.",
                )
            except httpx.HTTPStatusError as error:
                status = f"upstream_{error.response.status_code}"
                reason = "The live tutor is temporarily unavailable."
            except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
                status, reason = (
                    "invalid_or_unavailable",
                    "The live tutor could not return a valid lesson.",
                )
            finally:
                with guard:
                    inflight.discard(request_key)
                    if cache_key and lesson is not None:
                        cache[cache_key] = lesson
                        cache.move_to_end(cache_key)
                        if len(cache) > 128:
                            cache.popitem(last=False)
            s.execute(
                update(db.ai_logs)
                .where(db.ai_logs.c.id == log_id)
                .values(status=status)
            )
    if lesson is None:
        fallback = demo(data.question)
        lesson = fallback.model_dump() if hasattr(fallback, "model_dump") else fallback
    conversation_id = data.conversation_id
    payload = {
        "source": source,
        "lesson": lesson,
        "notice": reason if source == "demo" else None,
    }
    if user:
        if conversation_id is None:
            conversation_id = s.execute(
                insert(db.conversations).values(
                    user_id=user["id"], title=data.question[:160], mode=data.mode
                )
            ).inserted_primary_key[0]
        s.execute(
            insert(db.messages),
            [
                dict(
                    conversation_id=conversation_id,
                    role="user",
                    content={"question": data.question},
                ),
                dict(
                    conversation_id=conversation_id, role="assistant", content=payload
                ),
            ],
        )
        s.commit()
    return dict(payload, conversation_id=conversation_id)


@app.get("/api/admin", tags=["Administration"])
def admin(s: Database, user=Depends(admin_user)):
    return {
        "counts": {
            table.name: s.scalar(select(func.count()).select_from(table))
            for table in [
                db.users,
                db.subjects,
                db.topics,
                db.lessons,
                db.questions,
                db.attempts,
            ]
        },
        "users": rows(
            s,
            select(db.users.c.id, db.users.c.name, db.users.c.email, db.users.c.role)
            .order_by(db.users.c.id)
            .limit(100),
        ),
        "ai": rows(
            s,
            select(db.ai_logs.c.status, func.count().label("count")).group_by(
                db.ai_logs.c.status
            ),
        ),
        "subjects": rows(
            s,
            select(
                db.subjects.c.id, db.subjects.c.name, db.subjects.c.position
            ).order_by(db.subjects.c.position),
        ),
        "questions": list(
            s.scalars(
                select(db.questions.c.content)
                .join(db.quizzes)
                .where(db.quizzes.c.owner_id.is_(None))
                .order_by(db.questions.c.id)
            )
        ),
    }


class RoleEdit(BaseModel):
    role: Literal["student", "administrator"]


@app.put("/api/admin/users/{user_id}/role", tags=["Administration"])
def manage_role(user_id: int, data: RoleEdit, s: Database, user=Depends(admin_user)):
    if user_id == user["id"]:
        raise HTTPException(
            409, "Use a different administrator account to change this role"
        )
    if not s.execute(
        update(db.users).where(db.users.c.id == user_id).values(role=data.role)
    ).rowcount:
        raise HTTPException(404, "User not found")
    s.commit()
    return {"status": "updated"}


class SubjectEdit(BaseModel):
    position: int = Field(ge=0, le=99)


@app.put("/api/admin/subjects/{subject_id}", tags=["Administration"])
def order_subject(
    subject_id: int, data: SubjectEdit, s: Database, user=Depends(admin_user)
):
    if not s.execute(
        update(db.subjects)
        .where(db.subjects.c.id == subject_id)
        .values(position=data.position)
    ).rowcount:
        raise HTTPException(404, "Subject not found")
    s.commit()
    return {"status": "updated"}


@app.put("/api/admin/questions/{slug}", tags=["Administration"])
def manage_question(
    slug: str, data: GeneratedQuestion, s: Database, user=Depends(admin_user)
):
    item = row(
        s,
        select(db.questions.c.id, db.questions.c.content)
        .join(db.quizzes)
        .where(db.questions.c.slug == slug, db.quizzes.c.owner_id.is_(None)),
    )
    if not item:
        raise HTTPException(404, "Question not found")
    s.execute(
        update(db.questions)
        .where(db.questions.c.id == item["id"])
        .values(content=item["content"] | data.model_dump())
    )
    s.commit()
    return {"status": "updated"}


class ContentEdit(BaseModel):
    title: Name
    summary: str = Field(min_length=1, max_length=2000)
    content: str = Field(min_length=1, max_length=20000)


@app.put("/api/admin/lessons/{slug}", tags=["Administration"])
def edit_lesson(slug: str, data: ContentEdit, s: Database, user=Depends(admin_user)):
    topic_id = s.scalar(select(db.topics.c.id).where(db.topics.c.slug == slug))
    if not topic_id:
        raise HTTPException(404, "Lesson not found")
    s.execute(
        update(db.topics)
        .where(db.topics.c.id == topic_id)
        .values(title=data.title, summary=data.summary)
    )
    s.execute(
        update(db.lessons)
        .where(db.lessons.c.topic_id == topic_id)
        .values(content=data.content)
    )
    s.commit()
    return {"status": "updated"}


DIST = db.ROOT / "frontend" / "dist"


@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str):
    if path == "api" or path.startswith("api/"):
        raise HTTPException(404, "Endpoint not found")
    target = (DIST / path).resolve()
    if DIST in target.parents and target.is_file():
        return FileResponse(target)
    if (DIST / "index.html").is_file() and "." not in Path(path).name:
        return FileResponse(DIST / "index.html")
    raise HTTPException(404, "Page not found")
