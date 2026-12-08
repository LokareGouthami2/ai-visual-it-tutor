import React from "react";

const drawings = {
  code: (
    <>
      <path d="m40 34-15 14 15 14m42-28 15 14-15 14M67 25 54 72" />
      <path d="M19 17h86v63H19z" opacity=".4" />
    </>
  ),
  stacks: (
    <>
      <path d="m23 36 39-19 40 19-40 19zM23 49l39 19 40-19M23 62l39 19 40-19" />
      <circle cx="62" cy="36" r="4" fill="currentColor" />
    </>
  ),
  algorithms: (
    <>
      <path d="M19 69h86M29 69V51h12v18m10 0V40h12v29m10 0V29h12v40m10 0V19h12v50" />
    </>
  ),
  database: (
    <>
      <ellipse cx="62" cy="27" rx="34" ry="13" />
      <path d="M28 27v40c0 17 68 17 68 0V27M28 46c0 17 68 17 68 0" />
      <path d="M37 57h3m5 3h3" />
    </>
  ),
  chip: (
    <>
      <rect x="40" y="26" width="45" height="45" rx="7" />
      <rect x="50" y="36" width="25" height="25" rx="4" />
      <path d="M47 26V16m15 10V16m15 10V16M47 71v10m15-10v10m15-10v10M40 34H29m11 15H29m11 15H29m56-30h11M85 49h11M85 64h11" />
    </>
  ),
  network: (
    <>
      <path d="m29 54 34-30 31 28-32 22zM29 54l65-2M63 24l-1 50" />
      <g fill="var(--art-tint)">
        <circle cx="29" cy="54" r="7" />
        <circle cx="63" cy="24" r="7" />
        <circle cx="94" cy="52" r="7" />
        <circle cx="62" cy="74" r="7" />
      </g>
    </>
  ),
  roadmap: (
    <>
      <path d="M24 67h30V47h29V27h17" />
      <g fill="var(--art-tint)">
        <circle cx="24" cy="67" r="7" />
        <circle cx="54" cy="47" r="7" />
        <circle cx="83" cy="27" r="7" />
      </g>
      <path d="m97 20 7 7-7 7" />
    </>
  ),
  practice: (
    <>
      <rect x="35" y="16" width="54" height="67" rx="6" />
      <path d="m45 35 4 4 7-8m5 5h17M45 51l4 4 7-8m5 5h17m-33 16h33" />
    </>
  ),
};

const colors = {
  code: "violet",
  stacks: "mint",
  algorithms: "peach",
  database: "blue",
  chip: "rose",
  network: "blue",
  roadmap: "violet",
  practice: "mint",
};

export function ConceptArt({ kind = "network" }) {
  return (
    <svg
      aria-hidden="true"
      className={"concept-art art-" + colors[kind]}
      viewBox="0 0 124 96"
      fill="none"
    >
      <rect
        x="1"
        y="1"
        width="122"
        height="94"
        rx="17"
        fill="var(--art-tint)"
      />
      <path
        d="M9 48h106M62 8v80"
        stroke="currentColor"
        strokeDasharray="2 6"
        opacity=".2"
      />
      <circle
        cx="62"
        cy="48"
        r="38"
        stroke="currentColor"
        strokeDasharray="2 6"
        opacity=".27"
      />
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {drawings[kind]}
      </g>
    </svg>
  );
}
