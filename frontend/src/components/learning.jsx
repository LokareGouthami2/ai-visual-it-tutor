import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { ConceptArt } from "./ConceptArt.jsx";

const headerArt = {
  "INTERACTIVE LEARNING": "algorithms",
  "THE CURRICULUM": "stacks",
  "GUIDED STUDY": "roadmap",
  "STUDENT DASHBOARD": "algorithms",
  "PERSONAL TUTOR": "network",
  ASSESSMENT: "practice",
  PROGRAMMING: "code",
  "STUDY TOOLS": "practice",
  LESSON: "database",
  OPERATIONS: "chip",
};

export function PageTitle({ tag, title, desc }) {
  return (
    <div className="page-title">
      <div>
        {tag && <div className="eyebrow">{tag}</div>}
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      <ConceptArt kind={headerArt[tag] || "network"} />
    </div>
  );
}
export function Notice({ children, error = false }) {
  return children ? (
    <p className={error ? "error" : "notice"} role={error ? "alert" : "status"}>
      {children}
    </p>
  ) : null;
}
export function SignInPrompt() {
  return (
    <div className="panel">
      <h2>Keep your learning record</h2>
      <p>Sign in to save your work and return to it on another device.</p>
      <Link className="button forest" to="/signin">
        Sign In <ArrowRight size={16} />
      </Link>
    </div>
  );
}
