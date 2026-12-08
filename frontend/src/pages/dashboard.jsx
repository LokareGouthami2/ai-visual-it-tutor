import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, FlaskConical, Target } from "lucide-react";
import { PageTitle, Notice, SignInPrompt } from "../components/learning.jsx";
import { useData } from "../hooks/useData.js";

function Calendar({ events }) {
  const days = Array.from({ length: 28 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - 27 + i);
    const key = day.toLocaleDateString("en-CA");
    return {
      key,
      count: events.filter(
        (e) =>
          new Date(
            e.created_at.endsWith("Z") || e.created_at.includes("+")
              ? e.created_at
              : e.created_at + "Z",
          ).toLocaleDateString("en-CA") === key,
      ).length,
    };
  });
  return (
    <div className="calendar" aria-label="Activity over the last 28 days">
      {days.map(({ key, count }) => (
        <span
          key={key}
          className={count ? "recorded" : ""}
          title={key + " · " + count + " events"}
          aria-label={key + " · " + count + " events"}
        />
      ))}
    </div>
  );
}
export function Dashboard({ user, pending }) {
  const [data, error] = useData(user ? "/dashboard" : null),
    [catalog] = useData("/subjects"),
    [saved] = useData(user ? "/bookmarks" : null),
    [questions] = useData(user ? "/quiz" : null);
  if (pending) return <p>Loading your workspace…</p>;
  if (!user)
    return (
      <>
        <PageTitle
          tag="DEMO MODE"
          title="Your learning workspace"
          desc="Explore the platform as a guest, or create an account to track your learning."
        />
        <div className="topic-grid">
          {[
            [
              "Explore subjects",
              "Find a topic and start a lesson.",
              "/subjects",
              BookOpen,
            ],
            [
              "Open Visual Lab",
              "Run an interactive computer science simulation.",
              "/lab",
              FlaskConical,
            ],
            [
              "Try a quiz",
              "Practice with sample assessment questions.",
              "/practice",
              Target,
            ],
          ].map(([name, desc, to, Icon]) => (
            <Link className="panel topic" key={to} to={to}>
              <Icon />
              <h3>{name}</h3>
              <p>{desc}</p>
            </Link>
          ))}
        </div>
        <div className="content-section">
          <SignInPrompt />
        </div>
      </>
    );
  const completed = data?.progress.filter((p) => p.state === "completed") || [],
    recent = data?.progress.slice(0, 5) || [];
  const today = new Date().toLocaleDateString("en-CA");
  const todayDone = new Set(
    (data?.activity || [])
      .filter(
        (a) =>
          a.event === "completed" &&
          new Date(
            a.created_at +
              (a.created_at.includes("+") || a.created_at.endsWith("Z")
                ? ""
                : "Z"),
          ).toLocaleDateString("en-CA") === today,
      )
      .map((a) => a.target),
  ).size;
  const missed = new Set(
    questions?.filter((q) => data?.weak.includes(q.id)).map((q) => q.topic),
  );
  const topics = catalog?.flatMap((g) => g.topics);
  const next =
    topics?.find((t) => missed.has(t.id)) ||
    topics?.find((t) => !completed.some((c) => c.slug === t.id));
  return (
    <>
      <PageTitle
        tag="STUDENT DASHBOARD"
        title={"Welcome, " + user.name}
        desc="Pick up a lesson, review your results or continue a roadmap."
      />
      <Notice error>{error}</Notice>
      {!data && !error && <p>Loading your progress…</p>}
      {data && (
        <>
          <div className="stat-grid">
            <div className="panel">
              <span>Completed lessons</span>
              <strong>{completed.length}</strong>
            </div>
            <div className="panel">
              <span>Daily learning goal</span>
              <strong>
                {todayDone} / {user.daily_goal}
              </strong>
            </div>
            <div className="panel">
              <span>Recent quiz attempts</span>
              <strong>{data.attempts.length}</strong>
            </div>
          </div>
          <div className="two-panel content-section">
            <section className="panel">
              <h2>Continue learning</h2>
              {recent.length ? (
                <ul className="link-list">
                  {recent.map((p) => (
                    <li key={p.slug}>
                      <Link to={"/lessons/" + p.slug}>
                        {p.title} <ArrowRight size={15} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Your recently studied topics will appear here.</p>
              )}
              {next && (
                <Link className="text-link" to={"/lessons/" + next.id}>
                  Recommended: {next.title} <ArrowRight size={15} />
                </Link>
              )}
            </section>
            <section className="panel">
              <h2>Learning activity</h2>
              <Calendar events={data.activity} />
              <p>Last 28 days</p>
            </section>
            <section className="panel">
              <h2>Saved lessons</h2>
              {saved?.some((b) => b.kind === "lesson") ? (
                <ul className="link-list">
                  {saved
                    .filter((b) => b.kind === "lesson")
                    .map((b) => (
                      <li key={b.id}>
                        <Link to={"/lessons/" + b.target}>
                          {catalog
                            ?.flatMap((g) => g.topics)
                            .find((t) => t.id === b.target)?.title || b.target}
                        </Link>
                      </li>
                    ))}
                </ul>
              ) : (
                <p>Save a lesson to revisit it here.</p>
              )}
              <Link className="text-link" to="/notebook">
                Open notebook <ArrowRight size={15} />
              </Link>
            </section>
            <section className="panel">
              <h2>Quiz performance</h2>
              {data.attempts.length ? (
                <ul>
                  {data.attempts.slice(0, 5).map((a) => (
                    <li key={a.id}>
                      {a.score}/{a.total} correct ·{" "}
                      {Math.round((a.score / a.total) * 100)}% · {a.seconds}s
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Your scores will appear after your first quiz.</p>
              )}
              {data.weak.length > 0 && (
                <p>Practice missed concepts: {data.weak.join(", ")}.</p>
              )}
              <Link className="text-link" to="/practice">
                Open Practice Arena <ArrowRight size={15} />
              </Link>
            </section>
            <section className="panel">
              <h2>Subject progress</h2>
              {catalog?.map((g) => (
                <div className="mastery" key={g.id}>
                  <label>
                    {g.name}{" "}
                    <progress
                      value={
                        completed.filter((c) => c.subject === g.name).length
                      }
                      max={g.topics.length || 1}
                    />
                  </label>
                </div>
              ))}
            </section>
            <section className="panel">
              <h2>Learning roadmap</h2>
              <p>
                Build on completed prerequisites with an ordered study plan.
              </p>
              <Link className="text-link" to="/roadmaps">
                View roadmaps <ArrowRight size={15} />
              </Link>
            </section>
          </div>
        </>
      )}
    </>
  );
}
