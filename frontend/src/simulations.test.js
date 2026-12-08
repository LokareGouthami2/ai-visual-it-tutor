import test from "node:test";
import assert from "node:assert/strict";
import { configs, simulate } from "./simulations.js";

for (const [id, , , input] of configs) {
  test(id + " produces valid steps for default input", () => {
    const frames = simulate(id, input);
    assert.ok(frames.length);
    assert.ok(frames.every((frame) => frame.text));
  });
}
for (const id of ["bubble", "selection", "insertion", "merge", "quick"]) {
  test(id + " sorts negative values and duplicates", () => {
    assert.deepEqual(
      simulate(id, "4, -2, 4, 0, -6").at(-1).values,
      [-6, -2, 0, 4, 4],
    );
  });
}
test("search finds target and rejects unsorted binary input", () => {
  assert.match(
    simulate("binary", "1, 2, 4", { value: 4 }).at(-1).text,
    /index 2/,
  );
  assert.match(
    simulate("linear", "1, 2, 4", { value: 5 }).at(-1).text,
    /absent/,
  );
  assert.throws(() => simulate("binary", "4, 2, 1"), /ascending/);
});
test("BFS and DFS use different traversal orders", () => {
  const edges = "0-1, 0-2, 1-3, 2-4";
  assert.deepEqual(simulate("bfs", edges).at(-1).values, [0, 1, 2, 3, 4]);
  assert.deepEqual(simulate("dfs", edges).at(-1).values, [0, 1, 3, 2, 4]);
});
test("Round Robin admits new jobs before re-enqueueing", () => {
  assert.deepEqual(simulate("rr", "0:4, 2:2", { value: 2 }).at(-1).values, [
    "P1 · 0–2",
    "P2 · 2–4",
    "P1 · 4–6",
  ]);
});
test("FIFO and LRU evict different pages on a hit", () => {
  assert.deepEqual(
    simulate("fifo", "1, 2, 1, 3", { value: 2 }).at(-1).values,
    [2, 3],
  );
  assert.deepEqual(
    simulate("lru", "1, 2, 1, 3", { value: 2 }).at(-1).values,
    [1, 3],
  );
});
test("left join retains unmatched students", () => {
  assert.ok(
    simulate("join", "", { operation: "left" })
      .at(-1)
      .values.includes("Sam → NULL"),
  );
  assert.ok(
    !simulate("join")
      .at(-1)
      .values.some((v) => v.includes("Sam")),
  );
});
