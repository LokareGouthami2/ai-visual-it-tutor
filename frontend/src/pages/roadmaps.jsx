import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PageTitle, Notice, SignInPrompt } from "../components/learning.jsx";
import { useData } from "../hooks/useData.js";
import { api } from "../services/api.js";

export function Roads({ user }) {
  const [paths, error, reload] = useData("/roadmaps"),
    [selected, setSelected] = useState(0),
    [message, setMessage] = useState("");
  const path = paths?.[selected],
    next = path?.modules.findIndex((m) => !m.completed);
  return (
    <>
      <PageTitle
        tag="GUIDED STUDY"
        title="Learning roadmaps"
        desc="Work through prerequisites, objectives and practice in sequence."
      />
      <Notice error>{error || message}</Notice>
      {path && (
        <>
          <label className="filter">
            Choose a roadmap
            <select
              value={selected}
              onChange={(e) => {
                setSelected(Number(e.target.value));
                setMessage("");
              }}
            >
              {paths.map((p, i) => (
                <option key={p.id} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <section className="panel content-section">
            <h2>{path.name}</h2>
            <p>
              Prerequisite: basic computer literacy. Each module builds on the
              preceding one.
            </p>
            <p>
              {path.modules.filter((m) => m.completed).length} /{" "}
              {path.modules.length} modules complete
            </p>
            <ol className="road-list">
              {path.modules.map((m, i) => (
                <li key={m.id}>
                  <h3>
                    {m.title} {m.completed && <Check size={16} />}
                  </h3>
                  <p>{m.summary}</p>
                  <p className="muted">
                    {m.minutes} minutes · Read the lesson, then write and check
                    your own example.
                  </p>
                  <div className="actions">
                    <Link className="text-link" to={"/lessons/" + m.slug}>
                      Open lesson <ArrowRight size={16} />
                    </Link>
                    {user && i === next && (
                      <button
                        className="button secondary"
                        onClick={async () => {
                          try {
                            await api("/roadmaps/modules/" + m.id, "PUT");
                            setMessage("");
                            reload();
                          } catch (e) {
                            setMessage(e.message);
                          }
                        }}
                      >
                        Mark complete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
      {!user && (
        <div className="content-section">
          <SignInPrompt />
        </div>
      )}
    </>
  );
}
