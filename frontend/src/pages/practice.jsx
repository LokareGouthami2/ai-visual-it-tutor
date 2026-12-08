import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageTitle, Notice } from "../components/learning.jsx";
import { useData } from "../hooks/useData.js";
import { api } from "../services/api.js";
import { modes } from "../utils/modes.js";

export function Practice({ user }) {
  const [qs, error] = useData("/quiz"),
    [catalog] = useData("/subjects"),
    [params] = useSearchParams(),
    topic = params.get("topic") || "";
  const [subject, setSubject] = useState("");
  const [difficulty, setDifficulty] = useState(""),
    [include, setInclude] = useState(topic),
    [timed, setTimed] = useState(false),
    [items, setItems] = useState([]),
    [answers, setAnswers] = useState({}),
    [result, setResult] = useState(null),
    [problem, setProblem] = useState(""),
    [busy, setBusy] = useState(false),
    [seconds, setSeconds] = useState(0);
  const start = useRef(0),
    locked = useRef(false);
  const [generationTopic, setGenerationTopic] = useState(""),
    [generating, setGenerating] = useState(false),
    [generated, setGenerated] = useState(false);
  async function generateQuiz(e) {
    e.preventDefault();
    setGenerating(true);
    setProblem("");
    try {
      select(
        await api("/quiz/generate", "POST", {
          topic: generationTopic,
          difficulty: difficulty || "Beginner",
        }),
      );
      setGenerated(true);
    } catch (err) {
      setProblem(err.message);
    } finally {
      setGenerating(false);
    }
  }
  const select = (questions) => {
    setItems(questions);
    setAnswers({});
    setResult(null);
    setProblem("");
    setSeconds(0);
    start.current = Date.now();
  };
  async function submit() {
    if (locked.current || !items.length) return;
    locked.current = true;
    setBusy(true);
    setProblem("");
    try {
      const selected = Object.fromEntries(
        items.map((q) => [q.id, answers[q.id] ?? -1]),
      );
      setResult(
        await api("/quiz/submit", "POST", {
          answers: selected,
          seconds: Math.min(
            86400,
            Math.floor((Date.now() - start.current) / 1000),
          ),
        }),
      );
    } catch (e) {
      setProblem(e.message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!items.length || result) return;
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - start.current) / 1000)),
      500,
    );
    return () => clearInterval(timer);
  }, [items, result]);
  useEffect(() => {
    if (timed && seconds >= 120 && !result && !busy && !problem) submit();
  }, [timed, seconds, result, busy, problem]);
  const subjectTopics = catalog?.find((item) => item.name === subject)?.topics;
  const available = (qs || []).filter(
    (q) =>
      (!difficulty || q.difficulty === difficulty) &&
      (!include || q.topic === include) &&
      (!subject || subjectTopics?.some((topic) => topic.id === q.topic)),
  );
  return (
    <>
      <PageTitle
        tag="ASSESSMENT"
        title="Practice Arena"
        desc="Answer questions and read the reasoning for each answer."
      />
      <Notice error>{error || problem}</Notice>
      <div className="panel">
        <div className="inline-form">
          <label>
            Difficulty
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="">All levels</option>
              {modes.slice(1, 4).map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setInclude("");
              }}
            >
              <option value="">All subjects</option>
              {catalog
                ?.filter((group) =>
                  group.topics.some((t) => qs?.some((q) => q.topic === t.id)),
                )
                .map((group) => (
                  <option key={group.id}>{group.name}</option>
                ))}
            </select>
          </label>
          <label>
            Topic
            <select
              value={include}
              onChange={(e) => setInclude(e.target.value)}
            >
              <option value="">All topics</option>
              {[
                ...new Set(
                  [...(qs || []).map((q) => q.topic), topic].filter(Boolean),
                ),
              ].map((t) => (
                <option key={t} value={t}>
                  {t.replaceAll("-", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              disabled={items.length > 0 && !result}
              checked={timed}
              onChange={(e) => setTimed(e.target.checked)}
            />{" "}
            2-minute timer
          </label>
          <button
            className="button forest"
            disabled={!available.length || busy}
            onClick={() => {
              select(available);
              setGenerated(false);
            }}
          >
            Start practice
          </button>
        </div>
        {qs && !available.length && <p>No questions match these filters.</p>}
      </div>
      {user && (
        <details className="panel content-section">
          <summary>Generate a live practice quiz</summary>
          <form className="inline-form content-section" onSubmit={generateQuiz}>
            <label>
              Computer science topic
              <input
                required
                maxLength={160}
                value={generationTopic}
                onChange={(e) => setGenerationTopic(e.target.value)}
              />
            </label>
            <button className="button secondary" disabled={generating || busy}>
              {generating ? "Generating…" : "Generate quiz"}
            </button>
          </form>
        </details>
      )}
      {items.length > 0 && (
        <form
          className="content-section form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {generated && <div className="eyebrow">GENERATED PRACTICE</div>}
          {timed && !result && (
            <p role="timer">{Math.max(0, 120 - seconds)} seconds remaining</p>
          )}
          {items.map((q) => (
            <fieldset className="panel question" key={q.id}>
              <legend>
                {q.type} · {q.difficulty}
              </legend>
              <h3>{q.prompt}</h3>
              {q.options.map((option, i) => (
                <label className="checkbox" key={i}>
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === i}
                    disabled={!!result || busy}
                    onChange={() => setAnswers({ ...answers, [q.id]: i })}
                  />{" "}
                  {option}
                </label>
              ))}
              {result && (
                <Notice error={!result.results[q.id].correct}>
                  {result.results[q.id].correct
                    ? "Correct."
                    : "Answer: " +
                      q.options[result.results[q.id].answer] +
                      "."}{" "}
                  {result.results[q.id].explanation}
                </Notice>
              )}
            </fieldset>
          ))}
          {result ? (
            <div className="panel">
              <h2>
                {result.score} / {result.total} correct
              </h2>
              <p>
                {result.saved
                  ? "Attempt saved to your dashboard."
                  : "Demo attempt. Sign in to keep your results."}
              </p>
              {result.score < result.total && (
                <button
                  type="button"
                  className="button forest"
                  onClick={() =>
                    select(items.filter((q) => !result.results[q.id].correct))
                  }
                >
                  Retry incorrect answers
                </button>
              )}
            </div>
          ) : (
            <button className="button forest" disabled={busy}>
              {busy ? "Scoring…" : "Submit answers"}
            </button>
          )}
        </form>
      )}
    </>
  );
}
