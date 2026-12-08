import React, { useState } from "react";
import { PageTitle, Notice } from "../components/learning.jsx";
import { useData } from "../hooks/useData.js";
import { api } from "../services/api.js";

export function Admin({ user, pending }) {
  const allowed = user?.role === "administrator";
  const [data, error, reload] = useData(allowed ? "/admin" : null),
    [catalog] = useData(allowed ? "/subjects" : null),
    [slug, setSlug] = useState(""),
    [lesson, , refresh] = useData(
      allowed && slug ? "/lessons/" + encodeURIComponent(slug) : null,
    ),
    [message, setMessage] = useState(""),
    [failed, setFailed] = useState(false);
  async function commit(path, values) {
    try {
      await api(path, "PUT", values);
      setFailed(false);
      setMessage("Changes saved.");
      reload();
      return true;
    } catch (err) {
      setFailed(true);
      setMessage(err.message);
      return false;
    }
  }
  async function save(e) {
    e.preventDefault();
    if (
      await commit(
        "/admin/lessons/" + encodeURIComponent(slug),
        Object.fromEntries(new FormData(e.target)),
      )
    )
      refresh();
  }

  return (
    <>
      <PageTitle tag="OPERATIONS" title="Administration" />
      {pending ? (
        <p>Checking access…</p>
      ) : !allowed ? (
        <Notice error>Administrator access is required.</Notice>
      ) : (
        <>
          <Notice error>{error}</Notice>
          {data && (
            <>
              <div className="stat-grid">
                {Object.entries(data.counts).map(([key, value]) => (
                  <div className="panel" key={key}>
                    <span>{key.replaceAll("_", " ")}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="two-panel content-section">
                <section className="panel">
                  <h2>Users</h2>
                  <ul className="link-list">
                    {data.users.map((u) => (
                      <li key={u.id}>
                        <strong>{u.name}</strong> · {u.email}
                        {u.id === user.id ? (
                          <p>{u.role}</p>
                        ) : (
                          <form
                            className="inline-form"
                            onSubmit={(e) => {
                              e.preventDefault();
                              commit(
                                "/admin/users/" + u.id + "/role",
                                Object.fromEntries(new FormData(e.target)),
                              );
                            }}
                          >
                            <label>
                              Role
                              <select name="role" defaultValue={u.role}>
                                <option value="student">Student</option>
                                <option value="administrator">
                                  Administrator
                                </option>
                              </select>
                            </label>
                            <button className="button secondary">
                              Save role
                            </button>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="panel">
                  <h2>AI request status</h2>
                  {data.ai.length ? (
                    <ul>
                      {data.ai.map((a) => (
                        <li key={a.status}>
                          {a.status} · {a.count}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No live requests recorded.</p>
                  )}
                </section>
              </div>
              <section className="panel content-section">
                <h2>Subject order</h2>
                <div className="topic-grid">
                  {data.subjects.map((subject) => (
                    <form
                      key={subject.id}
                      className="inline-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        commit("/admin/subjects/" + subject.id, {
                          position: Number(
                            new FormData(e.target).get("position"),
                          ),
                        });
                      }}
                    >
                      <label>
                        {subject.name}
                        <input
                          name="position"
                          defaultValue={subject.position}
                          type="number"
                          min="0"
                          max="99"
                          required
                        />
                      </label>
                      <button className="button secondary">Save order</button>
                    </form>
                  ))}
                </div>
              </section>
              <section className="panel content-section">
                <h2>Review and edit lesson content</h2>
                <label>
                  Topic
                  <select
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setMessage("");
                    }}
                  >
                    <option value="">Choose a topic</option>
                    {catalog
                      ?.flatMap((g) => g.topics)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                  </select>
                </label>
                {lesson?.id === slug && (
                  <form
                    className="form-stack content-section"
                    key={slug}
                    onSubmit={save}
                  >
                    <label>
                      Title
                      <input
                        name="title"
                        defaultValue={lesson.title}
                        maxLength={160}
                        required
                      />
                    </label>
                    <label>
                      Summary
                      <textarea
                        name="summary"
                        defaultValue={lesson.summary}
                        maxLength={2000}
                        required
                      />
                    </label>
                    <label>
                      Content
                      <textarea
                        name="content"
                        defaultValue={lesson.content}
                        maxLength={20000}
                        required
                        rows={6}
                      />
                    </label>
                    <button className="button forest">Save lesson</button>
                  </form>
                )}
              </section>
              <section className="panel content-section">
                <h2>Review practice questions</h2>
                {data.questions.map((q) => (
                  <details className="content-section" key={q.id}>
                    <summary>{q.prompt}</summary>
                    <form
                      className="form-stack content-section"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = new FormData(e.target);
                        commit("/admin/questions/" + q.id, {
                          type: q.type,
                          prompt: form.get("prompt"),
                          options: form.getAll("option"),
                          answer: Number(form.get("answer")) - 1,
                          explanation: form.get("explanation"),
                        });
                      }}
                    >
                      <label>
                        Question
                        <textarea
                          name="prompt"
                          defaultValue={q.prompt}
                          required
                        />
                      </label>
                      {q.options.map((option, i) => (
                        <label key={i}>
                          Option {i + 1}
                          <input
                            name="option"
                            defaultValue={option}
                            required
                            maxLength={120}
                          />
                        </label>
                      ))}
                      <label>
                        Correct option number
                        <input
                          type="number"
                          name="answer"
                          defaultValue={q.answer + 1}
                          min="1"
                          max={q.options.length}
                          required
                        />
                      </label>
                      <label>
                        Explanation
                        <textarea
                          name="explanation"
                          defaultValue={q.explanation}
                          required
                        />
                      </label>
                      <button className="button secondary">
                        Save question
                      </button>
                    </form>
                  </details>
                ))}
              </section>
              <Notice error={failed}>{message}</Notice>
            </>
          )}
        </>
      )}
    </>
  );
}
