import React, { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Bookmark, Sparkles } from "lucide-react";
import { PageTitle, Notice } from "../components/learning.jsx";
import { DiagramView } from "../components/diagram.jsx";
import { useData } from "../hooks/useData.js";
import { api } from "../services/api.js";
import { modes } from "../utils/modes.js";

export function Tutor({ user }) {
  const { state } = useLocation();
  const [params] = useSearchParams(),
    [question, setQuestion] = useState(
      (state?.question || params.get("topic") || "").slice(0, 14000),
    ),
    [mode, setMode] = useState("Beginner"),
    [id, setId] = useState(null),
    [turns, setTurns] = useState([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const [availability] = useData("/tutor/status");
  const [history, , reload] = useData(user ? "/tutor/conversations" : null);
  async function ask(text) {
    if (text.trim().length < 2) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await api("/tutor", "POST", {
        question: text,
        mode,
        conversation_id: id,
      });
      setId(result.conversation_id);
      setTurns((prev) => [...prev, { question: text, ...result }]);
      setQuestion("");
      if (user) reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function restore(item) {
    try {
      const messages = await api("/tutor/conversations/" + item.id);
      setTurns(
        messages.flatMap((msg, i) =>
          msg.role === "assistant"
            ? [{ question: messages[i - 1]?.content.question, ...msg.content }]
            : [],
        ),
      );
      setId(item.id);
      setMode(item.mode);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <PageTitle
        tag="PERSONAL TUTOR"
        title="Ask the AI tutor"
        desc="Ask a computer science question for free. Create an account to save conversations and learning progress."
      />
      {availability?.live_configured === false && (
        <Notice>
          Built-in lessons are available. Live AI is awaiting configuration.
        </Notice>
      )}
      <div className="panel">
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
        >
          <label>
            Question
            <textarea
              aria-label="Question"
              maxLength={14000}
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What is machine learning?"
            />
          </label>
          <label>
            Explanation mode
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              {modes.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="actions">
            <button className="button forest" disabled={busy}>
              <Sparkles size={16} /> {busy ? "Preparing lesson…" : "Ask tutor"}
            </button>
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => ask("Stacks")}
            >
              Example: Stacks
            </button>
            {turns.length > 0 && (
              <button
                type="button"
                className="button secondary"
                disabled={busy}
                onClick={() => {
                  setTurns([]);
                  setId(null);
                  setNotice("");
                  setError("");
                }}
              >
                New conversation
              </button>
            )}
          </div>
        </form>
        {user && history?.length > 0 && (
          <details className="content-section">
            <summary>Previous conversations</summary>
            <div className="button-list">
              {history.map((item) => (
                <button
                  className="plain"
                  disabled={busy}
                  key={item.id}
                  onClick={() => restore(item)}
                >
                  {item.title}
                </button>
              ))}
            </div>
          </details>
        )}
      </div>
      <Notice error>{error}</Notice>
      <Notice>{notice}</Notice>
      {turns.map(({ question: q, lesson, source, notice: reason }, i) => (
        <article key={i} className="panel content-section prose">
          <p className="eyebrow">
            {source === "demo" ? "BUILT-IN DEMO" : "GEMINI RESPONSE"}
          </p>
          {reason && <p className="notice">{reason}</p>}
          <p className="muted">Question: {q}</p>
          <h2>{lesson.title}</h2>
          <p>{lesson.definition}</p>
          {[
            ["Why it matters", lesson.importance],
            ["Analogy", lesson.analogy],
            ["Technical example", lesson.example],
          ].map(
            ([label, value]) =>
              value && (
                <section key={label}>
                  <h3>{label}</h3>
                  <p>{value}</p>
                </section>
              ),
          )}
          {[
            ["Steps", lesson.steps],
            ["Common mistakes", lesson.mistakes],
            ["Key takeaways", lesson.takeaways],
            ["Practice", lesson.practice],
            ["Related concepts", lesson.related],
          ].map(
            ([label, list]) =>
              list?.length > 0 && (
                <section key={label}>
                  <h3>{label}</h3>
                  <ul>
                    {list.map((v, j) => (
                      <li key={j}>{v}</li>
                    ))}
                  </ul>
                </section>
              ),
          )}
          {lesson.code && (
            <pre>
              <code>{lesson.code}</code>
            </pre>
          )}
          {lesson.diagram && (
            <>
              <DiagramView diagram={lesson.diagram} />
              {user && (
                <button
                  className="button secondary"
                  onClick={async () => {
                    try {
                      await api("/bookmarks", "POST", {
                        kind: "diagram",
                        target: lesson.title,
                        content: lesson.diagram,
                      });
                      setNotice("Diagram bookmarked.");
                    } catch (e) {
                      setError(e.message);
                    }
                  }}
                >
                  <Bookmark size={16} /> Bookmark diagram
                </button>
              )}
            </>
          )}
        </article>
      ))}
    </>
  );
}
