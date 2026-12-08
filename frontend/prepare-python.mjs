import { mkdir, copyFile } from "node:fs/promises";
const destination = new URL("./public/python/runtime/", import.meta.url);
await mkdir(destination, { recursive: true });
for (const name of ["skulpt.min.js", "skulpt-stdlib.js"]) {
  await copyFile(
    new URL("./node_modules/skulpt/dist/" + name, import.meta.url),
    new URL(name, destination),
  );
}
await copyFile(new URL("./node_modules/skulpt/LICENSE", import.meta.url), new URL("LICENSE.txt", destination));
