"use strict";

function runPython() {
  self.onmessage = async ({ data: { runtime, code, input } }) => {
    let output = "";
    const limit = 16000;
    try {
      importScripts(runtime + "skulpt.min.js", runtime + "skulpt-stdlib.js");
      const lines =
        input === "" ? [] : input.replace(/\r\n/g, "\n").split("\n");
      let cursor = 0;
      Sk.configure({
        __future__: Sk.python3,
        execLimit: 4000,
        output(text) {
          if (output.length + text.length > limit) {
            output = (output + text).slice(0, limit);
            throw new Error("Output limit reached (16,000 characters).");
          }
          output += text;
        },
        inputfunTakesPrompt: true,
        inputfun(prompt) {
          if (cursor >= lines.length)
            throw new Sk.builtin.EOFError(
              "Enter an input line for each input() call.",
            );
          output += String(prompt ?? "");
          return lines[cursor++];
        },
        read(path) {
          if (!Object.hasOwn(Sk.builtinFiles.files, path))
            throw new Error("This module is unavailable in the browser.");
          return Sk.builtinFiles.files[path];
        },
      });
      self.postMessage({ type: "started" });
      await Sk.misceval.asyncToPromise(() =>
        Sk.importMainWithBody("__main__", false, code, true),
      );
      self.postMessage({ type: "result", output, error: "" });
    } catch (error) {
      self.postMessage({
        type: "result",
        output: output.slice(0, limit),
        error: String(error).slice(0, 2000),
      });
    }
  };
}

addEventListener(
  "message",
  ({ source, origin, data }) => {
    if (
      source !== parent ||
      origin !== location.origin ||
      data?.type !== "run-python"
    )
      return;
    const { id, code, input } = data;
    if (
      typeof id !== "string" ||
      typeof code !== "string" ||
      typeof input !== "string" ||
      code.length > 12000 ||
      input.length > 4000
    )
      return;
    const url = URL.createObjectURL(
      new Blob(["(" + runPython.toString() + ")()"], {
        type: "text/javascript",
      }),
    );
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    const send = (message) => parent.postMessage({ id, ...message }, origin);
    worker.onmessage = ({ data: message }) => {
      send(message);
      if (message.type === "result") worker.terminate();
    };
    worker.onerror = () => {
      worker.terminate();
      send({
        type: "result",
        output: "",
        error:
          "The Python runtime could not start. Try running the program again.",
      });
    };
    worker.postMessage({
      code,
      input,
      runtime: new URL("./runtime/", location.href).href,
    });
  },
  { once: true },
);
