import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageTitle, Notice } from "../components/learning.jsx";
import { api } from "../services/api.js";

export function Auth({ user, onUser }) {
  const [register, setRegister] = useState(false),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await api(
        "/auth/" + (register ? "register" : "login"),
        "POST",
        Object.fromEntries(new FormData(e.target)),
      );
      onUser(await api("/me"));
      navigate("/dashboard");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (user) return <Profile user={user} onUser={onUser} />;
  return (
    <div className="narrow">
      <PageTitle
        tag="STUDENT ACCESS"
        title={register ? "Create an account" : "Sign in"}
        desc="Keep your lessons, practice results and study notes together."
      />
      <form className="panel form-stack" onSubmit={send}>
        {register && (
          <label>
            Name
            <input name="name" required maxLength={160} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={10}
            maxLength={128}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <Notice error>{message}</Notice>
        <button className="button forest" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign In"}
        </button>
        <button
          type="button"
          className="plain"
          onClick={() => {
            setRegister(!register);
            setMessage("");
          }}
        >
          {register
            ? "Already have an account? Sign in"
            : "Create a student account"}
        </button>
        <Link className="text-link" to="/dashboard">
          Continue in demo mode <ArrowRight size={16} />
        </Link>
      </form>
    </div>
  );
}
function Profile({ user, onUser }) {
  const [message, setMessage] = useState(""),
    [error, setError] = useState(false);
  const navigate = useNavigate();
  async function send(e, path, method, transform) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    try {
      await api(path, method, transform ? transform(values) : values);
      onUser(await api("/me"));
      setError(false);
      setMessage("Changes saved.");
      if (path.endsWith("password")) e.target.reset();
    } catch (err) {
      setError(true);
      setMessage(err.message);
    }
  }
  return (
    <>
      <PageTitle tag="ACCOUNT" title="Your profile" desc={user.email} />
      <div className="two-panel">
        <form
          className="panel form-stack"
          onSubmit={(e) =>
            send(e, "/me", "PATCH", (v) => ({
              ...v,
              daily_goal: Number(v.daily_goal),
            }))
          }
        >
          <h2>Learning preferences</h2>
          <label>
            Name
            <input
              name="name"
              defaultValue={user.name}
              required
              maxLength={160}
            />
          </label>
          <label>
            Daily lesson goal
            <input
              name="daily_goal"
              type="number"
              min="1"
              max="20"
              required
              defaultValue={user.daily_goal}
            />
          </label>
          <button className="button forest">Save profile</button>
        </form>
        <form
          className="panel form-stack"
          onSubmit={(e) => send(e, "/me/password", "POST")}
        >
          <h2>Change password</h2>
          <label>
            Current password
            <input
              name="current"
              type="password"
              minLength="10"
              required
              autoComplete="current-password"
            />
          </label>
          <label>
            New password
            <input
              name="replacement"
              type="password"
              minLength="10"
              required
              autoComplete="new-password"
            />
          </label>
          <button className="button forest">Update password</button>
        </form>
      </div>
      <Notice error={error}>{message}</Notice>
      <button
        className="button secondary"
        onClick={async () => {
          try {
            await api("/auth/logout", "POST");
            onUser(null);
            navigate("/");
          } catch (e) {
            setError(true);
            setMessage(e.message);
          }
        }}
      >
        Sign out
      </button>
    </>
  );
}
