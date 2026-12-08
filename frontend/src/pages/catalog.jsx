import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Bookmark, Check } from "lucide-react";
import { PageTitle, Notice } from "../components/learning.jsx";
import { useData } from "../hooks/useData.js";
import { api } from "../services/api.js";

import { ConceptArt } from "../components/ConceptArt.jsx";

const subjectArt = {
  Programming: "code",
  "Data Structures": "stacks",
  Algorithms: "algorithms",
  Databases: "database",
  "Operating Systems": "chip",
  "Computer Networks": "network",
  "Software Engineering": "roadmap",
};

export function Subjects() {
  const [data, error] = useData("/subjects");
  const [params, setParams] = useSearchParams(),
    subject = params.get("subject"),
    [search, setSearch] = useState("");
  const groups = (data || [])
    .filter((g) => !subject || g.name === subject)
    .map((g) => ({
      ...g,
      topics: g.topics.filter((t) =>
        (t.title + " " + t.summary)
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    }))
    .filter((g) => g.topics.length);
  return (
    <>
      <PageTitle
        tag="THE CURRICULUM"
        title="Explore subjects"
        desc="Browse the core computer science curriculum."
      />
      <div className="inline-form">
        <label>
          Subject
          <select
            value={subject || ""}
            onChange={(e) =>
              setParams(e.target.value ? { subject: e.target.value } : {})
            }
          >
            <option value="">All subjects</option>
            {data?.map((g) => (
              <option key={g.id}>{g.name}</option>
            ))}
          </select>
        </label>
        <label>
          Search topics
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Try stacks or DNS"
          />
        </label>
      </div>
      <Notice error>{error}</Notice>
      {!data && !error && <p>Loading subjects…</p>}
      {data && !groups.length && <p>No topics match the filter.</p>}
      {groups.map((g) => (
        <section className="content-section" key={g.id}>
          <div className="catalog-heading">
            <ConceptArt kind={subjectArt[g.name] || "network"} />
            <h2>{g.name}</h2>
          </div>
          <div className="topic-grid">
            {g.topics.map((t) => (
              <Link
                className="panel topic"
                key={t.id}
                to={"/lessons/" + encodeURIComponent(t.id)}
              >
                <h3>
                  {t.title} <ArrowRight size={16} />
                </h3>
                <p>{t.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
export function LessonPage({ user }) {
  const { slug } = useParams(),
    [data, error] = useData("/lessons/" + encodeURIComponent(slug)),
    [message, setMessage] = useState(""),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    if (user)
      api("/progress/" + encodeURIComponent(slug), "PUT", {
        state: "studied",
      }).catch((e) => {
        setFailed(true);
        setMessage(e.message);
      });
  }, [slug, user]);
  async function action(path, method, body, text) {
    try {
      await api(path, method, body);
      setFailed(false);
      setMessage(text);
    } catch (e) {
      setFailed(true);
      setMessage(e.message);
    }
  }
  if (!data || data.id !== slug)
    return <Notice error={!!error}>{error || "Loading lesson…"}</Notice>;
  return (
    <>
      <PageTitle tag="LESSON" title={data.title} desc={data.summary} />
      <article className="panel prose">
        <h2>Study the concept</h2>
        <p className="preserve">{data.content}</p>
        <h2>Check your understanding</h2>
        <p>
          Explain the concept in your own words, then work through a concrete
          example and identify where you would use it.
        </p>
        <div className="actions">
          <Link className="button secondary" to="/lab">
            Open Visual Lab
          </Link>
          <Link
            className="button secondary"
            to={"/tutor?topic=" + encodeURIComponent(data.title)}
          >
            Ask the tutor
          </Link>
          <Link
            className="button secondary"
            to={"/practice?topic=" + encodeURIComponent(slug)}
          >
            Practice
          </Link>
        </div>
      </article>
      <div className="actions content-section">
        {user ? (
          <>
            <button
              className="button forest"
              onClick={() =>
                action(
                  "/progress/" + encodeURIComponent(slug),
                  "PUT",
                  { state: "completed" },
                  "Lesson marked complete.",
                )
              }
            >
              <Check size={17} /> Mark complete
            </button>
            <button
              className="button secondary"
              onClick={() =>
                action(
                  "/bookmarks",
                  "POST",
                  { kind: "lesson", target: slug },
                  "Saved to your notebook.",
                )
              }
            >
              <Bookmark size={17} /> Save lesson
            </button>
          </>
        ) : (
          <Link to="/signin" className="text-link">
            Sign in to record progress <ArrowRight size={16} />
          </Link>
        )}
      </div>
      <Notice error={failed}>{message}</Notice>
    </>
  );
}
