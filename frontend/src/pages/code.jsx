import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PythonEditor } from "../components/PythonEditor.jsx";
import { PageTitle, Notice } from "../components/learning.jsx";

const examples = [
  {
    name: "Sum an array",
    code: [
      "total = 0",
      "for value in values:",
      "    total += value",
      "print(total)",
    ],
    notes: [
      "Initialize an accumulator.",
      "Visit one item at a time.",
      "Add the item to the accumulator.",
      "Display the total.",
    ],
    evaluate(values) {
      let total = 0;
      return [
        { line: 0, total },
        ...values.flatMap((value) => [
          { line: 1, value, total },
          { line: 2, value, total: (total += value) },
        ]),
        { line: 3, total, output: total },
      ];
    },
  },
  {
    name: "Find the largest value",
    code: [
      "largest = values[0]",
      "for value in values[1:]:",
      "    largest = max(largest, value)",
      "print(largest)",
    ],
    notes: [
      "Use the first value as the initial maximum.",
      "Visit every remaining value.",
      "Keep whichever value is larger.",
      "Display the maximum.",
    ],
    evaluate(values) {
      let largest = values[0];
      return [
        { line: 0, largest },
        ...values.slice(1).flatMap((value) => [
          { line: 1, value, largest },
          { line: 2, value, largest: (largest = Math.max(largest, value)) },
        ]),
        { line: 3, largest, output: largest },
      ];
    },
  },
];
export function CodeWorkspace() {
  const [selected, setSelected] = useState(0),
    [input, setInput] = useState("4, 7, 2"),
    [step, setStep] = useState(0),
    [frames, setFrames] = useState(examples[0].evaluate([4, 7, 2])),
    [error, setError] = useState("");
  const example = examples[selected],
    frame = frames[step];
  function reset(index, source) {
    const tokens = source.trim().split(/\s*,\s*/);
    if (tokens.length > 18 || tokens.some((t) => !/^-?\d{1,4}$/.test(t))) {
      setError("Enter 1–18 comma-separated integers of up to four digits.");
      return;
    }
    setSelected(index);
    setStep(0);
    setFrames(examples[index].evaluate(tokens.map(Number)));
    setError("");
  }
  return (
    <>
      <PageTitle
        tag="PROGRAMMING"
        title="Code workspace"
        desc="Write and run Python, then trace a worked example to see how each step changes the variables."
      />
      <PythonEditor />
      <div className="panel content-section">
        <h2>Step-through examples</h2>
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            reset(selected, input);
          }}
        >
          <label>
            Program
            <select
              value={selected}
              onChange={(e) => {
                setInput("4, 7, 2");
                reset(Number(e.target.value), "4, 7, 2");
              }}
            >
              {examples.map((item, i) => (
                <option value={i} key={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Input values
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={120}
            />
          </label>
          <button className="button forest">Apply input</button>
        </form>
        <Notice error>{error}</Notice>
        <div className="two-panel content-section">
          <div>
            <pre className="code-lines">
              {example.code.map((line, i) => (
                <div key={i} className={i === frame.line ? "current" : ""}>
                  <span className="ln">{i + 1}</span>
                  {line
                    .split(/(\bfor\b|\bin\b|\bprint\b|\bmax\b|\b\d+\b)/)
                    .map((token, j) => (
                      <span
                        key={j}
                        className={
                          /^(for|in|print|max|\d+)$/.test(token) ? "syntax" : ""
                        }
                      >
                        {token}
                      </span>
                    ))}
                </div>
              ))}
            </pre>
            <p>{example.notes[frame.line]}</p>
          </div>
          <div className="panel">
            <h3>Variable state</h3>
            <dl>
              {Object.entries(frame)
                .filter(([key]) => key !== "line")
                .map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
            <p>Expected output: {frames.at(-1).output}</p>
            <p>Time O(n) · auxiliary space O(1).</p>
          </div>
        </div>
        <div className="actions">
          <button className="button secondary" onClick={() => setStep(0)}>
            Restart
          </button>
          <button
            className="button secondary"
            disabled={!step}
            onClick={() => setStep(step - 1)}
          >
            Previous
          </button>
          <button
            className="button forest"
            disabled={step >= frames.length - 1}
            onClick={() => setStep(step + 1)}
          >
            Next step
          </button>
          <Link
            className="text-link"
            to={
              "/tutor?topic=" +
              encodeURIComponent(
                "Explain common Python mistakes in this code: " +
                  example.code.join("\n"),
              )
            }
          >
            Ask tutor about this example <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </>
  );
}
