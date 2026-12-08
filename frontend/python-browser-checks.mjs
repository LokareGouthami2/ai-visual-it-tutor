import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto((process.env.TEST_BASE_URL || "http://localhost:3000") + "/code");
  const code = page.getByLabel("Python code", { exact: true });
  const run = page.getByRole("button", { name: "Run Python" });
  const output = page.locator(".python-editor pre").first();

  await code.fill("n = int(input())\nfor i in range(1, n + 1):\n    print(i ** 2)");
  await page.getByLabel("Program input").fill("3");
  await run.click();
  await output.filter({ hasText: /1\s+4\s+9/ }).waitFor();

  await code.fill("print(1 / 0)");
  await run.click();
  await page.getByRole("alert").filter({ hasText: "ZeroDivisionError" }).waitFor();
  await page.getByRole("link", { name: "Ask tutor about this code" }).click();
  const question = await page.getByLabel("Question", { exact: true }).inputValue();
  assert.match(question, /print\(1 \/ 0\)/);
  assert.match(question, /ZeroDivisionError/);

  await page.goBack();
  await code.fill("while True:\n    pass");
  await run.click();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await page.getByRole("alert").filter({ hasText: "Execution stopped" }).waitFor();
  assert.deepEqual(errors, []);
  console.log("Python playground browser checks passed: custom code, stdin, runtime error, tutor handoff and stop.");
} finally {
  await browser.close();
}
