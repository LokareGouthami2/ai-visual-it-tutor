import { writeFileSync } from "node:fs";
import { configs } from "../frontend/src/simulations.js";

const configurations = configs.map(
  ([id, title, subject, input, complexity]) => ({
    id,
    title,
    subject,
    input,
    complexity,
  }),
);
writeFileSync(
  new URL("../backend/app/visualizers.json", import.meta.url),
  JSON.stringify(configurations, null, 2) + "\n",
);
