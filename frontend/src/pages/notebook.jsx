import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import { PageTitle, Notice, SignInPrompt } from "../components/learning.jsx";
import { DiagramView } from "../components/diagram.jsx";
import { useData } from "../hooks/useData.js";
import { api } from "../services/api.js";

const blank = { title: "", subject: "", body: "" };
export function Notebook({ user }) {
  const [notes, error, reload] = useData(user ? "/notes" : null),
    [bookmarks, bookmarkError, refresh] = useData(user ? "/bookmarks" : null),
    [note, setNote] = useState(blank),
    [query, setQuery] = useState(""),
    [subject, setSubject] = useState(""),
    [problem, setProblem] = useState("");
  if (!user)
    return (
      <>
        <PageTitle tag="STUDY TOOLS" title="Study notebook" />
        <SignInPrompt />
      </>
    );
  async function save(e) {
    e.preventDefault();
    try {
      await api(
        note.id ? "/notes/" + note.id : "/notes",
        note.id ? "PUT" : "POST",
        { title: note.title, subject: note.subject, body: note.body },
      );
      setNote(blank);
      setProblem("");
      reload();
    } catch (e) {
      setProblem(e.message);
    }
  }
  async function remove(path, after) {
    try {
      await api(path, "DELETE");
      setProblem("");
      after();
    } catch (e) {
      setProblem(e.message);
    }
  }
  const matches = (notes || []).filter(
    (n) =>
      (!subject || n.subject === subject) &&
      (n.title + " " + n.subject + " " + n.body)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const saved = (bookmarks || []).filter((b) =>
    b.target.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageTitle
        tag="STUDY TOOLS"
        title="Study notebook"
        desc="Collect lesson bookmarks, diagrams and personal notes."
      />
      <Notice error>{error || bookmarkError || problem}</Notice>
      <div className="two-panel">
        <form className="panel form-stack print-hide" onSubmit={save}>
          <h2>{note.id ? "Edit note" : "New note"}</h2>
          {[
            ["Title", "title"],
            ["Subject", "subject"],
            ["Note", "body"],
          ].map(([label, key]) => (
            <label key={key}>
              {label}
              {key === "body" ? (
                <textarea
                  required
                  rows={5}
                  maxLength={16000}
                  value={note[key]}
                  onChange={(e) => setNote({ ...note, [key]: e.target.value })}
                />
              ) : (
                <input
                  required
                  maxLength={160}
                  value={note[key]}
                  onChange={(e) => setNote({ ...note, [key]: e.target.value })}
                />
              )}
            </label>
          ))}
          <div className="actions">
            <button className="button forest">Save note</button>
            {note.id && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setNote(blank)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        <section className="panel">
          <h2>Your notes</h2>
          <div className="inline-form print-hide">
            <label>
              Search saved content
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label>
              Subject
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="">All subjects</option>
                {[...new Set(notes?.map((n) => n.subject))].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <button className="button secondary" onClick={() => window.print()}>
              <Download size={16} /> Print / save PDF
            </button>
          </div>
          {!matches.length && <p>No matching notes.</p>}
          {matches.map((n) => (
            <article className="notebook-entry" key={n.id}>
              <h3>{n.title}</h3>
              <p className="muted">{n.subject}</p>
              <p className="preserve">{n.body}</p>
              <div className="actions print-hide">
                <button className="plain" onClick={() => setNote(n)}>
                  Edit
                </button>
                <button
                  className="plain"
                  onClick={() =>
                    remove("/notes/" + n.id, () => {
                      if (note.id === n.id) setNote(blank);
                      reload();
                    })
                  }
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>
      <section className="panel content-section print-hide">
        <h2>Bookmarks</h2>
        {!saved.length && <p>No matching bookmarks.</p>}
        {saved.map((b) => (
          <article key={b.id} className="notebook-entry">
            {b.kind === "lesson" ? (
              <Link className="text-link" to={"/lessons/" + b.target}>
                {b.target.replaceAll("-", " ")} <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <h3>{b.target}</h3>
                <DiagramView diagram={b.content} />
              </>
            )}{" "}
            <button
              className="plain"
              onClick={() => remove("/bookmarks/" + b.id, refresh)}
            >
              Remove
            </button>
          </article>
        ))}
      </section>
    </>
  );
}
