import React, { useEffect, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  StepBack,
  StepForward,
  FlaskConical,
} from "lucide-react";
import { PageTitle } from "./components/learning.jsx";
import { configs, simulate } from "./simulations.js";

export function NetworkGraph({
  nodes,
  edges,
  active = [],
  scale = 1,
  pan = 0,
}) {
  const levels = Math.max(...nodes.map((n) => n.depth ?? 0));
  const ordered = [...nodes].sort((a, b) => a.id - b.id);
  const treeOrder = levels ? [...nodes].sort((a, b) => a.value - b.value) : [];
  const positions = new Map(
    ordered.map((n, i) => {
      if (levels) {
        const index = treeOrder.indexOf(n);
        return [
          n.id,
          [
            (560 * (index + 1)) / (treeOrder.length + 1),
            40 + (200 * n.depth) / levels,
          ],
        ];
      }
      const angle = (i * 2 * Math.PI) / nodes.length - Math.PI / 2;
      return [
        n.id,
        nodes.length === 1
          ? [280, 140]
          : [280 + 210 * Math.cos(angle), 140 + 100 * Math.sin(angle)],
      ];
    }),
  );
  return (
    <svg
      className="network-graph"
      viewBox="0 0 560 280"
      role="img"
      aria-label={nodes.map((n) => n.label).join(", ")}
    >
      <g
        transform={`translate(${280 + pan} 140) scale(${scale}) translate(-280 -140)`}
      >
        {edges.map(([a, b], i) => {
          const [x, y] = positions.get(a),
            [x2, y2] = positions.get(b);
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              opacity=".35"
              strokeWidth="2"
            />
          );
        })}
        {ordered.map((n) => {
          const [x, y] = positions.get(n.id);
          return (
            <g key={n.id}>
              <rect
                x={x - (n.label.length > 7 ? 60 : 22)}
                y={y - 20}
                width={n.label.length > 7 ? 120 : 44}
                height="40"
                rx="16"
                fill={active.includes(n.id) ? "#e5c586" : "#205748"}
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={active.includes(n.id) ? "#172a26" : "white"}
                fontSize="12"
              >
                {n.label.length > 18 ? n.label.slice(0, 17) + "…" : n.label}
              </text>
              <title>{n.label}</title>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
const defaults = (id) => ({
  value:
    { bst: 7, linear: 7, binary: 7, rr: 2, fifo: 3, lru: 3 }[id] ??
    (["bfs", "dfs"].includes(id) ? "" : 9),
  index: 1,
  operation: id === "join" ? "inner" : "insert",
  domain: "example.com",
});
export default function Lab() {
  const [id, setId] = useState("bubble"),
    [input, setInput] = useState(configs.find((c) => c[0] === "bubble")[3]),
    [options, setOptions] = useState(defaults("bubble"));
  const [frames, setFrames] = useState(() =>
      simulate("bubble", configs.find((c) => c[0] === "bubble")[3]),
    ),
    [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(650),
    [error, setError] = useState("");
  const cfg = configs.find((c) => c[0] === id),
    frame = frames[step];
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step >= frames.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, speed);
    return () => clearTimeout(timer);
  }, [playing, step, frames, speed]);
  function load(next, values, parameters) {
    try {
      setFrames(simulate(next, values, parameters));
      setStep(0);
      setPlaying(false);
      setError("");
    } catch (e) {
      setError(e.message);
      setPlaying(false);
    }
  }
  const field = (key, value) => setOptions({ ...options, [key]: value });
  const switchTo = (cfg) => {
    const nextOptions = defaults(cfg[0]);
    setId(cfg[0]);
    setInput(cfg[3]);
    setOptions(nextOptions);
    load(cfg[0], cfg[3], nextOptions);
  };
  const showValue = [
    "array",
    "stack",
    "queue",
    "bst",
    "bfs",
    "dfs",
    "linear",
    "binary",
    "rr",
    "fifo",
    "lru",
  ].includes(id);
  const charts = cfg[2] === "Algorithms" && !["linear", "binary"].includes(id);
  return (
    <>
      <PageTitle
        tag="INTERACTIVE LEARNING"
        title="Visual Lab"
        desc="Change the inputs and trace each operation at your own pace."
      />
      <div className="lab-layout">
        <aside className="panel lab-nav" aria-label="Visualizers">
          {[...new Set(configs.map((c) => c[2]))].map((group) => (
            <section key={group}>
              <h3>{group}</h3>
              {configs
                .filter((c) => c[2] === group)
                .map((c) => (
                  <button
                    key={c[0]}
                    aria-pressed={id === c[0]}
                    onClick={() => switchTo(c)}
                  >
                    {c[1]}
                  </button>
                ))}
            </section>
          ))}
        </aside>
        <section className="panel lab-work">
          <div className="section-head">
            <div>
              <h2>{cfg[1]}</h2>
              <p>{cfg[4]}</p>
            </div>
            <FlaskConical size={28} />
          </div>
          <form
            className="inline-form lab-form"
            onSubmit={(e) => {
              e.preventDefault();
              load(id, input, options);
            }}
          >
            {cfg[3] && (
              <label>
                {["fcfs", "sjf", "rr"].includes(id)
                  ? "Arrival:burst"
                  : ["bfs", "dfs"].includes(id)
                    ? "Undirected edges"
                    : "Input values"}
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={220}
                />
              </label>
            )}
            {showValue && (
              <label>
                {{
                  rr: "Quantum",
                  fifo: "Frames",
                  lru: "Frames",
                  bfs: "Start node",
                  dfs: "Start node",
                  bst: "Search target",
                  linear: "Search target",
                  binary: "Search target",
                }[id] || "Value"}
                <input
                  type="number"
                  value={options.value}
                  onChange={(e) => field("value", e.target.value)}
                />
              </label>
            )}
            {id === "array" && (
              <label>
                Index
                <input
                  type="number"
                  min="0"
                  value={options.index}
                  onChange={(e) => field("index", e.target.value)}
                />
              </label>
            )}
            {["array", "join"].includes(id) && (
              <label>
                Operation
                <select
                  value={options.operation}
                  onChange={(e) => field("operation", e.target.value)}
                >
                  {(id === "array"
                    ? [
                        ["insert", "Insert"],
                        ["remove", "Delete"],
                      ]
                    : [
                        ["inner", "Inner join"],
                        ["left", "Left join"],
                      ]
                  ).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {["dns", "http", "packet"].includes(id) && (
              <label>
                Hostname
                <input
                  value={options.domain}
                  onChange={(e) => field("domain", e.target.value)}
                  maxLength={99}
                />
              </label>
            )}
            {(cfg[3] || ["join", "dns", "http", "packet"].includes(id)) && (
              <button className="button forest">Apply input</button>
            )}
          </form>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="simulation-stage">
            {frame.graph ? (
              <NetworkGraph {...frame.graph} active={frame.active} />
            ) : (
              <div className={charts ? "bars" : "chips"}>
                {frame.values.map((n, i) => (
                  <div
                    key={i}
                    className={frame.active.includes(i) ? "active" : ""}
                    style={
                      charts
                        ? {
                            height:
                              28 +
                              (125 * Math.abs(n)) /
                                Math.max(1, ...frame.values.map(Math.abs)),
                          }
                        : undefined
                    }
                  >
                    {n}
                  </div>
                ))}
              </div>
            )}
            {frame.graph && frame.values.length > 0 && (
              <p>Visit order: {frame.values.join(" → ")}</p>
            )}
          </div>
          <div className="lab-controls">
            <button
              aria-label="Restart"
              onClick={() => {
                setStep(0);
                setPlaying(false);
              }}
            >
              <RotateCcw size={18} />
            </button>
            <button
              aria-label="Previous step"
              disabled={!step}
              onClick={() => {
                setStep(step - 1);
                setPlaying(false);
              }}
            >
              <StepBack size={18} />
            </button>
            <button
              aria-label={playing ? "Pause" : "Play"}
              className="forest"
              onClick={() => {
                if (step === frames.length - 1) setStep(0);
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              aria-label="Next step"
              disabled={step >= frames.length - 1}
              onClick={() => {
                setStep(step + 1);
                setPlaying(false);
              }}
            >
              <StepForward size={18} />
            </button>
            <label>
              Speed{" "}
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              >
                <option value="1200">Slow</option>
                <option value="650">Normal</option>
                <option value="250">Fast</option>
              </select>
            </label>
          </div>
          <div className="operation" aria-live="polite">
            <strong>
              Step {step + 1} of {frames.length}
            </strong>
            <p>{frame.text}</p>
          </div>
        </section>
      </div>
    </>
  );
}
