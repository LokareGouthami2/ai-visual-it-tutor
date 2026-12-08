import React, { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Braces,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Shield,
  Sparkles,
  Target,
  Workflow,
} from "lucide-react";
import Lab from "./lab.jsx";
import { api } from "./services/api.js";
import { PageTitle } from "./components/learning.jsx";
import { Auth } from "./pages/account.jsx";
import { Subjects, LessonPage } from "./pages/catalog.jsx";
import { Dashboard } from "./pages/dashboard.jsx";
import { Tutor } from "./pages/tutor.jsx";
import { Practice } from "./pages/practice.jsx";
import { Roads } from "./pages/roadmaps.jsx";
import { Notebook } from "./pages/notebook.jsx";
import { CodeWorkspace } from "./pages/code.jsx";
import { Admin } from "./pages/admin.jsx";

const workspaceLinks = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/subjects", "Subjects", BookOpen],
  ["/lab", "Visual Lab", FlaskConical],
  ["/tutor", "AI Tutor", Sparkles],
  ["/code", "Code Workspace", Braces],
  ["/practice", "Practice Arena", Target],
  ["/roadmaps", "Roadmaps", Workflow],
  ["/notebook", "Notebook", NotebookPen],
];
export default function Workspace() {
  const [user, setUser] = useState(null),
    [pending, setPending] = useState(true);
  useEffect(() => {
    let mounted = true;
    api("/me")
      .then((value) => {
        if (mounted) setUser(value);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setPending(false);
      });
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <>
      <nav className="workspace-nav" aria-label="Learning workspace">
        <div className="wrap">
          {workspaceLinks.map(([to, label, Icon]) => (
            <NavLink key={to} to={to}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          {user?.role === "administrator" && (
            <NavLink to="/admin">
              <Shield size={16} /> Admin
            </NavLink>
          )}
          {user && (
            <NavLink to="/signin">
              <GraduationCap size={16} /> Profile
            </NavLink>
          )}
        </div>
      </nav>
      <main className="wrap page" id="main">
        <Routes>
          <Route
            path="dashboard"
            element={<Dashboard user={user} pending={pending} />}
          />
          <Route path="subjects" element={<Subjects />} />
          <Route path="lessons/:slug" element={<LessonPage user={user} />} />
          <Route path="lab" element={<Lab />} />
          <Route
            path="tutor"
            element={<Tutor key={user?.id || "guest"} user={user} />}
          />
          <Route path="code" element={<CodeWorkspace />} />
          <Route path="practice" element={<Practice user={user} />} />
          <Route path="roadmaps" element={<Roads user={user} />} />
          <Route
            path="notebook"
            element={<Notebook key={user?.id || "guest"} user={user} />}
          />
          <Route
            path="signin"
            element={<Auth user={user} onUser={setUser} />}
          />
          <Route
            path="admin"
            element={<Admin user={user} pending={pending} />}
          />
          <Route
            path="*"
            element={
              <>
                <PageTitle
                  tag="PAGE UNAVAILABLE"
                  title="We couldn’t find that page"
                />
                <Link className="text-link" to="/">
                  Return home <ArrowRight size={16} />
                </Link>
              </>
            }
          />
        </Routes>
      </main>
    </>
  );
}
