import React, { useRef, useState } from "react";
import { Download } from "lucide-react";
import { NetworkGraph } from "../lab.jsx";

export function DiagramView({ diagram }) {
  const [scale, setScale] = useState(1),
    [pan, setPan] = useState(0),
    ref = useRef();
  function save() {
    const svg = ref.current.querySelector("svg").cloneNode(true);
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", "1120");
    svg.setAttribute("height", "560");
    svg.setAttribute("color", "#17483c");
    const uri = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(svg)], {
        type: "image/svg+xml",
      }),
    );
    const download = document.createElement("a");
    download.href = uri;
    download.download = "concept-diagram.svg";
    download.click();
    setTimeout(() => URL.revokeObjectURL(uri), 1000);
  }
  return (
    <div className="diagram" ref={ref}>
      <h3>{diagram.kind}</h3>
      <NetworkGraph
        nodes={diagram.nodes}
        edges={diagram.edges.map((e) => [e.source, e.target])}
        scale={scale}
        pan={pan}
      />
      <div className="inline-form">
        <label>
          Zoom
          <input
            type="range"
            min=".6"
            max="1.65"
            step=".05"
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
          />
        </label>
        <label>
          Pan
          <input
            type="range"
            min="-180"
            max="180"
            value={pan}
            onChange={(e) => setPan(Number(e.target.value))}
          />
        </label>
        <button className="button secondary" onClick={save}>
          <Download size={16} /> Export SVG
        </button>
      </div>
      <details>
        <summary>Diagram description</summary>
        <ul>
          {diagram.nodes.map((n) => (
            <li key={n.id}>{n.label}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
