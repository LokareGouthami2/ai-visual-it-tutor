import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Play, Square, ArrowRight } from "lucide-react";

const programs = {
  "Hello, Python": 'name = input("Your name: ")\nprint("Hello,", name)',
  "Sum a list":
    "numbers = [4, 7, 2]\ntotal = 0\nfor number in numbers:\n    total += number\nprint(total)",
  "Count word frequencies":
    'words = input("Enter words: ").lower().split()\ncounts = {}\nfor word in words:\n    counts[word] = counts.get(word, 0) + 1\nprint(counts)',
  "Check a prime":
    'n = int(input("Enter an integer: "))\nprime = n >= 2\nfor divisor in range(2, n):\n    if n % divisor == 0:\n        prime = False\n        break\nprint(prime)',
};

export function PythonEditor() {
  const [code, setCode] = useState(programs["Hello, Python"]);
  const [input, setInput] = useState("Ada");
  const [job, setJob] = useState(null);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const frame = useRef(null);

  useEffect(() => {
    if (!job) return;
    function finish(message) {
      setStatus("");
      setResult(message);
      setJob(null);
    }
    let timeout = window.setTimeout(
      () => finish({ error: "The Python runtime took too long to start." }),
      20000,
    );
    function receive(event) {
      const { data } = event;
      if (
        event.source !== frame.current?.contentWindow ||
        event.origin !== "null" ||
        data?.id !== job.id
      )
        return;
      if (data.type === "started") {
        setStatus("Running…");
        window.clearTimeout(timeout);
        timeout = window.setTimeout(
          () => finish({ error: "Execution stopped after six seconds." }),
          6000,
        );
      }
      if (data.type === "result")
        finish({ output: data.output, error: data.error });
    }
    window.addEventListener("message", receive);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
  }, [job]);

  return (
    <section className="panel python-editor" aria-labelledby="python-heading">
      <div className="section-head">
        <div>
          <h2 id="python-heading">Python playground</h2>
          <p>
            Write a Python 3 program or load an example, then run it in your
            browser.
          </p>
        </div>
        <label>
          Starter program
          <select
            defaultValue="Hello, Python"
            onChange={(event) => {
              const name = event.target.value;
              if (name) {
                setCode(programs[name]);
                setInput(
                  {
                    "Hello, Python": "Ada",
                    "Count word frequencies": "green blue green",
                    "Check a prime": "17",
                  }[name] || "",
                );
              }
            }}
          >
            <option value="">Pick an example</option>
            {Object.keys(programs).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="two-panel">
        <label>
          Python code
          <textarea
            aria-label="Python code"
            className="python-source"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={12}
            value={code}
            maxLength={12000}
            onChange={(event) => setCode(event.target.value)}
          />
        </label>
        <div>
          <label>
            Program input
            <textarea
              aria-label="Program input"
              className="python-source"
              rows={3}
              value={input}
              maxLength={4000}
              onChange={(event) => setInput(event.target.value)}
              placeholder="One line for each input() call"
            />
          </label>
          <h3 className="content-section">Output</h3>
          <pre aria-live="polite">
            {result?.output ||
              status ||
              (result ? "No output" : "Run a program to see its output.")}
          </pre>
          {result?.error && <pre role="alert">{result.error}</pre>}
        </div>
      </div>
      <div className="actions content-section">
        <button
          type="button"
          className="button forest"
          disabled={!code.trim() || !!job}
          onClick={() => {
            setStatus("Loading Python…");
            setResult(null);
            setJob({ id: crypto.randomUUID(), code, input });
          }}
        >
          <Play size={16} /> Run Python
        </button>
        {job && (
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              setJob(null);
              setStatus("");
              setResult({ error: "Execution stopped." });
            }}
          >
            <Square size={15} /> Stop
          </button>
        )}
        {code.trim() && (
          <Link
            className="text-link"
            to="/tutor"
            state={{
              question:
                "Explain this Python program step by step. If it fails, identify the cause and show a corrected version.\n\n" +
                code +
                (result?.error ? "\n\nError: " + result.error : ""),
            }}
          >
            Ask tutor about this code <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {job && (
        <iframe
          hidden
          title="Python execution sandbox"
          sandbox="allow-scripts"
          src="/python/sandbox.html"
          ref={frame}
          onLoad={() =>
            frame.current?.contentWindow?.postMessage(
              { type: "run-python", ...job },
              "*",
            )
          }
        />
      )}
    </section>
  );
}
