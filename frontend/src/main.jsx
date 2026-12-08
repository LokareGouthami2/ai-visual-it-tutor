import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Braces,
  Layers3,
  Network,
  Database,
  Cpu,
  Workflow,
  Moon,
  Sun,
  Menu,
  X,
  FlaskConical,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  Check,
  GraduationCap,
} from "lucide-react";
import "./styles.css";
import "./illustrations.css";
import { ConceptArt } from "./components/ConceptArt.jsx";

const Workspace = lazy(() => import("./workspace.jsx"));
const subjects = [
  [
    "Programming",
    "Build fluency in code and computational thinking.",
    Braces,
    "code",
    "#ecede2",
  ],
  [
    "Data Structures",
    "See how information is organized, stored and retrieved.",
    Layers3,
    "stacks",
    "#e4eee7",
  ],
  [
    "Algorithms",
    "Follow the steps behind searching, sorting and problem solving.",
    Workflow,
    "algorithms",
    "#f3e9d7",
  ],
  [
    "Databases",
    "Understand how data is modeled, queried and connected.",
    Database,
    "database",
    "#e7ede9",
  ],
  [
    "Operating Systems",
    "Explore how computers manage processes and memory.",
    Cpu,
    "chip",
    "#efe9df",
  ],
  [
    "Computer Networks",
    "Trace how information moves between computers.",
    Network,
    "network",
    "#e7ece4",
  ],
];
const sample = [
  [25, 48, 34, 62, 41, 55],
  [25, 34, 48, 62, 41, 55],
  [25, 34, 48, 41, 62, 55],
  [25, 34, 48, 41, 55, 62],
  [25, 34, 41, 48, 55, 62],
];
function HeroPreview() {
  const [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(
      () =>
        setStep((s) => {
          if (s === sample.length - 1) {
            setPlaying(false);
            return s;
          }
          return s + 1;
        }),
      650,
    );
    return () => clearInterval(id);
  }, [playing]);
  return (
    <aside className="hero-preview" aria-label="Bubble sort preview">
      <div className="preview-header">
        <span>
          <span className="live-dot" /> Interactive preview
        </span>
        <FlaskConical size={17} />
      </div>
      <h2>Bubble Sort</h2>
      <p>Watch an algorithm organize data.</p>
      <div className="preview-chart">
        {sample[step].map((n, i) => (
          <div
            key={n}
            className={i === step || i === step + 1 ? "highlight" : ""}
            style={{ height: n + 12 }}
          >
            <span>{n}</span>
          </div>
        ))}
      </div>
      <div className="preview-controls">
        <button
          aria-label="Restart preview"
          onClick={() => {
            setPlaying(false);
            setStep(0);
          }}
        >
          <RotateCcw size={15} />
        </button>
        <button
          className="play"
          onClick={() => {
            if (step === 4) setStep(0);
            setPlaying(!playing);
          }}
          aria-label={playing ? "Pause preview" : "Play preview"}
        >
          {playing ? <Pause size={17} /> : <Play size={16} />}
        </button>
        <button
          aria-label="Next preview step"
          onClick={() => setStep((step + 1) % sample.length)}
        >
          <ChevronRight size={18} />
        </button>
        <span>
          Step {step + 1} of {sample.length}
        </span>
      </div>
    </aside>
  );
}
function useParallax() {
  const ref = useRef(null);
  useEffect(() => {
    const hero = ref.current,
      media = matchMedia(
        "(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 720px), (update: slow)",
      );
    if (!hero) return;
    let frame = 0,
      visible = true,
      px = 0,
      py = 0,
      x = 0,
      y = 0,
      active = false;
    const draw = (time) => {
      x += ((active ? px : Math.sin(time / 4400) * 0.1) - x) * 0.075;
      y += ((active ? py : Math.cos(time / 5300) * 0.08) - y) * 0.075;
      hero.style.setProperty("--px", x.toFixed(3));
      hero.style.setProperty("--py", y.toFixed(3));
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (
        !media.matches &&
        visible &&
        (!navigator.hardwareConcurrency || navigator.hardwareConcurrency > 2)
      )
        frame = requestAnimationFrame(draw);
      else {
        hero.style.removeProperty("--px");
        hero.style.removeProperty("--py");
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(hero);
    const move = (e) => {
      const r = hero.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      active = true;
    };
    const leave = () => {
      active = false;
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      media.removeEventListener("change", sync);
    };
  }, []);
  return ref;
}
function SubjectCards() {
  return (
    <div className="subject-grid">
      {subjects.map(([name, desc, Icon, kind, tint]) => (
        <Link
          key={name}
          className={"subject-card subject-" + kind}
          to={"/subjects?subject=" + encodeURIComponent(name)}
        >
          <span className="subject-icon" style={{ background: tint }}>
            <Icon size={22} />
          </span>
          <ConceptArt kind={kind} />
          <ArrowUpRight className="subject-arrow" size={19} />
          <h3>{name}</h3>
          <p>{desc}</p>
        </Link>
      ))}
    </div>
  );
}
function Home() {
  const hero = useParallax();
  return (
    <main id="main" className="landing">
      <section className="hero" ref={hero}>
        <div className="hero-campus" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-label">
              <GraduationCap size={16} /> AN INTERACTIVE COMPUTER SCIENCE LAB
            </div>
            <h1>
              Don't just study <br className="wide" /> technology. <br />
              <em>Understand it.</em>
            </h1>
            <p>
              Explore computer science through interactive visuals, intelligent
              explanations and hands-on learning.
            </p>
            <div className="actions">
              <Link className="button gold" to="/dashboard">
                Start Learning <ArrowRight size={17} />
              </Link>
              <Link className="button outline" to="/lab">
                <FlaskConical size={17} /> Explore Visual Lab
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <HeroPreview />
          </div>
        </div>
      </section>
      <section className="wrap subjects" id="subjects">
        <div className="section-head">
          <div>
            <div className="eyebrow">THE CURRICULUM</div>
            <h2>Explore subjects</h2>
            <p>
              Start with the foundations or dive into a concept you’re curious
              about.
            </p>
          </div>
          <Link className="text-link" to="/subjects">
            View all subjects <ArrowRight size={17} />
          </Link>
        </div>
        <SubjectCards />
      </section>
      <section className="band" id="how-it-works">
        <div className="wrap">
          <div className="eyebrow">HOW IT WORKS</div>
          <h2>From concept to confidence</h2>
          <div className="steps">
            <article>
              <BookOpen />
              <h3>Read the lesson</h3>
              <p>Follow a clear explanation with a concrete example.</p>
              <Link to="/subjects">
                Browse the library <ArrowRight size={15} />
              </Link>
            </article>
            <article>
              <FlaskConical />
              <h3>Run the simulation</h3>
              <p>Change the input and watch each decision unfold.</p>
              <Link to="/lab">
                Open Visual Lab <ArrowRight size={15} />
              </Link>
            </article>
            <article>
              <Check />
              <h3>Check your understanding</h3>
              <p>
                Practice with a quiz and review the reasoning behind each
                answer.
              </p>
              <Link to="/practice">
                Open Practice Arena <ArrowRight size={15} />
              </Link>
            </article>
          </div>
        </div>
      </section>
      <section className="wrap feature-grid">
        <article>
          <ConceptArt kind="network" />
          <h2>Ask the AI tutor</h2>
          <p>
            Choose the level of explanation you need and ask follow-up questions
            as you learn.
          </p>
          <Link className="text-link" to="/tutor">
            Talk to the tutor <ArrowRight size={16} />
          </Link>
        </article>
        <article>
          <ConceptArt kind="code" />
          <h2>Trace a program</h2>
          <p>
            Step through an example and see how its variables change line by
            line.
          </p>
          <Link className="text-link" to="/code">
            Open code workspace <ArrowRight size={16} />
          </Link>
        </article>
        <article>
          <ConceptArt kind="roadmap" />
          <h2>Follow a roadmap</h2>
          <p>Work through an ordered path from prerequisites to practice.</p>
          <Link className="text-link" to="/roadmaps">
            Explore roadmaps <ArrowRight size={16} />
          </Link>
        </article>
        <article>
          <ConceptArt kind="algorithms" />
          <h2>Review your progress</h2>
          <p>
            See completed lessons and quiz attempts as you build your study
            record.
          </p>
          <Link className="text-link" to="/dashboard">
            View dashboard <ArrowRight size={16} />
          </Link>
        </article>
      </section>
      <section className="wrap faq" id="about">
        <div className="eyebrow">ABOUT THE PLATFORM</div>
        <h2>Frequently asked questions</h2>
        {[
          [
            "Do I need an account?",
            "You can explore the lessons, visualizers and sample practice as a guest. Sign in to keep your progress and notes across sessions.",
          ],
          [
            "Can I start as a beginner?",
            "Yes. Start with Computer Science Fundamentals or choose Beginner in the tutor.",
          ],
          [
            "Does the tutor require internet access?",
            "Live Gemini responses require a configured API key and internet access. The tutor labels its built-in demo lessons.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Link className="button forest" to="/dashboard">
          Start Learning <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}
function App() {
  const [dark, setDark] = useState(
      () => localStorage.getItem("avit-theme") !== "light",
    ),
    [menu, setMenu] = useState(false);
  const location = useLocation();
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("avit-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    setMenu(false);
    if (location.hash)
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      );
    else scrollTo(0, 0);
  }, [location]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="nav-wrap">
          <Link className="brand" to="/">
            <span className="brand-icon">
              <BookOpen size={22} />
            </span>
            <span>
              <strong>AI Visual IT Tutor</strong>
              <small>A product by Ananta Bodha Tech</small>
            </span>
          </Link>
          <nav
            className={menu ? "main-nav open" : "main-nav"}
            aria-label="Main navigation"
          >
            <NavLink end to="/">
              Home
            </NavLink>
            <NavLink to="/subjects">Explore Subjects</NavLink>
            <NavLink to="/lab">Visual Lab</NavLink>
            <Link to="/#how-it-works">How It Works</Link>
            <Link to="/#about">About</Link>
          </nav>
          <div className="nav-actions">
            <button
              className="theme"
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link className="sign-in" to="/signin">
              Sign In
            </Link>
            <Link className="button forest nav-cta" to="/dashboard">
              Start Learning <ArrowRight size={16} />
            </Link>
            <button
              className="menu-toggle"
              aria-expanded={menu}
              aria-label="Toggle menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/*"
          element={
            <Suspense
              fallback={<main className="wrap">Loading workspace…</main>}
            >
              <Workspace />
            </Suspense>
          }
        />
      </Routes>
      <footer>
        <div className="wrap footer-row">
          <div>
            <strong>AI Visual IT Tutor</strong>
            <p>A product by Ananta Bodha Tech · Developed by Gouthami Lokare</p>
          </div>
          <a href="mailto:anantabodha.tech@gmail.com">
            Contact <ArrowUpRight size={16} />
          </a>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
