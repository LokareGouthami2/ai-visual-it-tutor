import os
import tempfile
from pathlib import Path

db_dir = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = os.getenv("AVIT_TEST_DATABASE_URL") or "sqlite:///" + str(
    Path(db_dir.name) / "test.db"
)
os.environ["APP_ENV"] = "test"
os.environ.pop("GEMINI_API_KEY", None)

import httpx
import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import inspect, update

from app import db, main
from app.tutor import Diagram, demo


@pytest.fixture(scope="module", autouse=True)
def migrate():
    config = Config(str(db.ROOT / "backend" / "alembic.ini"))
    assert not inspect(db.engine).get_table_names(), (
        "Tests require an empty, disposable database"
    )
    command.upgrade(config, "d5aa1dada3ce")
    with db.Session.begin() as session:
        from sqlalchemy import text

        session.execute(
            text("INSERT INTO quizzes (id, name) VALUES (9000, 'Migration test')")
        )
        session.execute(
            text(
                "INSERT INTO quiz_questions (id, quiz_id, slug, content) VALUES (9000, 9000, 'migration-test', '{}')"
            )
        )
    command.upgrade(config, "head")
    with db.Session.begin() as session:
        assert (
            session.execute(
                text("SELECT COUNT(*) FROM quiz_questions WHERE id=9000")
            ).scalar_one()
            == 1
        )
        session.execute(text("DELETE FROM quizzes WHERE id=9000"))
    yield
    command.downgrade(config, "base")


def signup(client, email):
    response = client.post(
        "/api/auth/register",
        json={"name": "Learner", "email": email, "password": "local-test-password"},
    )
    assert response.status_code == 201, response.text
    assert "httponly" in response.headers["set-cookie"].lower()


def test_authentication_and_password_change():
    with TestClient(main.app) as client:
        assert client.get("/api/me").status_code == 401
        signup(client, "auth@example.test")
        original = client.cookies.get(main.COOKIE)
        assert client.get("/api/me").json()["role"] == "student"
        assert (
            client.post(
                "/api/me/password",
                json={
                    "current": "local-test-password",
                    "replacement": "local-new-password",
                },
            ).status_code
            == 200
        )
        assert (
            TestClient(main.app)
            .get("/api/me", headers={"Cookie": f"{main.COOKIE}={original}"})
            .status_code
            == 401
        )
        client.post("/api/auth/logout")
        assert client.get("/api/me").status_code == 401
        assert (
            client.post(
                "/api/auth/login",
                json={"email": "auth@example.test", "password": "local-new-password"},
            ).status_code
            == 200
        )


def test_notes_isolation_and_administrator_permissions():
    with TestClient(main.app) as first, TestClient(main.app) as other:
        signup(first, "owner@example.test")
        signup(other, "other@example.test")
        note = first.post(
            "/api/notes",
            json={"title": "Private", "subject": "Algorithms", "body": "Personal note"},
        ).json()
        assert other.get("/api/notes").json() == []
        assert other.delete(f"/api/notes/{note['id']}").status_code == 404
        assert first.get("/api/notes").json()[0]["title"] == "Private"
        assert other.get("/api/admin").status_code == 403
        assert (
            other.put(
                "/api/admin/lessons/python",
                json={"title": "Python", "summary": "Summary", "content": "Lesson"},
            ).status_code
            == 403
        )
        with db.Session.begin() as session:
            session.execute(
                update(db.users)
                .where(db.users.c.email == "owner@example.test")
                .values(role="administrator")
            )
        result = first.get("/api/admin")
        assert result.status_code == 200
        assert result.json()["counts"]["users"] >= 2


def test_quiz_scoring_progress_and_roadmaps():
    with TestClient(main.app) as client:
        signup(client, "progress@example.test")
        assert all("answer" not in q for q in client.get("/api/quiz").json())
        answers = {"stack": 1, "search": 0}
        result = client.post(
            "/api/quiz/submit", json={"answers": answers, "seconds": 15}
        ).json()
        assert result["score"] == 1 and result["saved"]
        assert result["results"]["search"]["correct"] is False
        for state in ["studied", "completed", "studied"]:
            assert (
                client.put("/api/progress/arrays", json={"state": state}).status_code
                == 200
            )
        dashboard = client.get("/api/dashboard").json()
        assert len(dashboard["progress"]) == 1
        assert dashboard["progress"][0]["state"] == "completed"
        assert dashboard["attempts"][0]["score"] == 1
        assert "search" in dashboard["weak"]
        first, second, *_ = client.get("/api/roadmaps").json()[0]["modules"]
        assert client.put(f"/api/roadmaps/modules/{second['id']}").status_code == 409
        assert client.put(f"/api/roadmaps/modules/{first['id']}").status_code == 200


def test_demo_and_structured_ai(monkeypatch):
    with TestClient(main.app) as client:
        guest = client.post("/api/tutor", json={"question": "Stacks"}).json()
        assert guest["source"] == "demo"
        assert guest["lesson"]["diagram"]["nodes"]
        machine_learning = client.post(
            "/api/tutor", json={"question": "what is Machine learning?"}
        ).json()
        assert machine_learning["lesson"]["title"] == "Machine learning"
        assert "spam filter" in machine_learning["lesson"]["example"]
        assert "Sign in" not in machine_learning["notice"]
        signup(client, "tutor@example.test")
        monkeypatch.setenv("GEMINI_API_KEY", "test-only")
        observed = []

        def fake_post(url, **kwargs):
            observed.append(kwargs["json"]["contents"])
            schema = kwargs["json"]["generationConfig"]["responseJsonSchema"]
            assert "title" in schema["properties"]
            request = httpx.Request("POST", url)
            question = observed[-1][-1]["parts"][0]["text"]
            if question == "Timeout":
                raise httpx.ReadTimeout("test", request=request)
            if question == "Rate limit":
                return httpx.Response(429, request=request)
            model_text = (
                "{}" if question == "Invalid" else demo("Stacks").model_dump_json()
            )
            return httpx.Response(
                200,
                request=request,
                json={"candidates": [{"content": {"parts": [{"text": model_text}]}}]},
            )

        monkeypatch.setattr(main.httpx, "post", fake_post)
        public = TestClient(main.app)
        monkeypatch.setattr(main, "GUEST_AI_LIMIT", 1)
        monkeypatch.setattr(main, "guest_ai_usage", {})
        live_guest = public.post("/api/tutor", json={"question": "Stacks"}).json()
        assert live_guest["source"] == "Gemini"
        assert live_guest["conversation_id"] is None
        limited = public.post("/api/tutor", json={"question": "Stacks"}).json()
        assert limited["source"] == "demo"
        assert "allowance" in limited["notice"]
        first = client.post("/api/tutor", json={"question": "Stacks"}).json()
        assert first["source"] == "Gemini"
        followup = client.post(
            "/api/tutor",
            json={
                "question": "Explain pop",
                "conversation_id": first["conversation_id"],
            },
        ).json()
        assert followup["source"] == "Gemini"
        assert [m["role"] for m in observed[-1]] == ["user", "model", "user"]
        for prompt in ["Invalid", "Timeout", "Rate limit"]:
            fallback = client.post("/api/tutor", json={"question": prompt}).json()
            assert fallback["source"] == "demo"
            assert fallback["notice"]
        outsider = TestClient(main.app)
        signup(outsider, "tutor-other@example.test")
        assert (
            outsider.get(
                f"/api/tutor/conversations/{first['conversation_id']}"
            ).status_code
            == 404
        )


def test_diagram_rejects_dangling_edges():
    with pytest.raises(ValueError):
        Diagram.model_validate(
            {
                "kind": "flowchart",
                "nodes": [{"id": "start", "label": "Start"}],
                "edges": [{"source": "start", "target": "missing"}],
            }
        )


def test_private_ai_quiz(monkeypatch):
    from app.tutor import GeneratedQuiz

    with TestClient(main.app) as owner, TestClient(main.app) as outsider:
        signup(owner, "quiz-owner@example.test")
        signup(outsider, "quiz-other@example.test")
        assert (
            owner.post(
                "/api/quiz/generate", json={"topic": "Arrays", "difficulty": "Beginner"}
            ).status_code
            == 503
        )
        monkeypatch.setenv("GEMINI_API_KEY", "test-only")
        payload = GeneratedQuiz.model_validate(
            {
                "questions": [
                    {
                        "type": "MCQ",
                        "prompt": f"Select the left option {i}.",
                        "options": ["A", "B"],
                        "answer": 0,
                        "explanation": "A is the left option.",
                    }
                    for i in range(3)
                ]
            }
        )
        monkeypatch.setattr(main, "generate_quiz", lambda *_: payload)
        response = owner.post(
            "/api/quiz/generate", json={"topic": "Arrays", "difficulty": "Beginner"}
        )
        assert response.status_code == 200, response.text
        generated = response.json()
        assert len(generated) == 3 and all("answer" not in q for q in generated)
        assert len(owner.get("/api/quiz").json()) == 5
        body = {"answers": {q["id"]: 0 for q in generated}, "seconds": 5}
        assert outsider.post("/api/quiz/submit", json=body).status_code == 422
        assert owner.post("/api/quiz/submit", json=body).json()["score"] == 3


def test_public_catalog_visualizers_and_cross_origin():
    with TestClient(main.app) as client:
        assert len(client.get("/api/subjects").json()) == 8
        assert len(client.get("/api/visualizations").json()) == 26
        assert (
            client.get("/api/lessons/stacks")
            .json()["content"]
            .startswith("A stack permits")
        )
        assert (
            client.post(
                "/api/auth/logout", headers={"Sec-Fetch-Site": "same-site"}
            ).status_code
            == 403
        )
