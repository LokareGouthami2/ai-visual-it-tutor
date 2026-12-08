import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const base = process.env.TEST_BASE_URL || "http://localhost:3000";
const errors = [];
const desktop = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
});
desktop.on("pageerror", (error) => errors.push(error.message));
try {
  await desktop.goto(base);
  await desktop
    .getByRole("heading", {
      name: "Don't just study technology. Understand it.",
    })
    .waitFor();
  await desktop.screenshot({ path: "../docs/screenshots/landing-desktop.png" });
  const hero = desktop.locator(".hero");
  await desktop.mouse.move(100, 220);
  await desktop.waitForFunction(
    () =>
      Math.abs(
        Number(document.querySelector(".hero").style.getPropertyValue("--px")),
      ) > 0.3,
  );
  assert.ok(await hero.evaluate((el) => !!el.style.getPropertyValue("--px")));
  await desktop.getByRole("button", { name: "Next preview step" }).click();
  await desktop.getByText("Step 2 of 5").waitFor();
  await desktop.getByRole("button", { name: "Use light theme" }).click();
  await desktop.reload();
  assert.equal(
    await desktop.locator("html").getAttribute("data-theme"),
    "light",
  );
  await desktop.getByRole("button", { name: "Use dark theme" }).click();
  await desktop
    .getByRole("link", { name: "Explore Visual Lab", exact: true })
    .click();
  await desktop.getByRole("heading", { name: "Bubble sort" }).waitFor();
  await desktop.getByRole("button", { name: "Next step", exact: true }).click();
  await desktop.getByText(/^Step 2 of /).waitFor();
  await desktop
    .getByRole("button", { name: "Previous step", exact: true })
    .click();
  await desktop.getByText(/^Step 1 of /).waitFor();
  await desktop.getByRole("button", { name: "Play", exact: true }).click();
  await desktop.getByText(/^Step 2 of /).waitFor();
  await desktop.getByRole("button", { name: "Pause", exact: true }).click();
  await desktop.getByRole("button", { name: "Restart", exact: true }).click();
  await desktop.getByText(/^Step 1 of /).waitFor();
  await desktop
    .getByRole("button", { name: "Graph breadth-first search" })
    .click();
  await desktop.getByRole("img", { name: "0, 1, 2, 3, 4" }).waitFor();
  await desktop.screenshot({ path: "../docs/screenshots/visual-lab.png" });
  await desktop.getByRole("link", { name: "AI Tutor", exact: true }).click();
  await desktop.getByRole("button", { name: "Example: Stacks" }).click();
  await desktop.getByLabel("Question").fill("What is machine learning?");
  await desktop.getByRole("button", { name: "Ask tutor" }).click();
  await desktop
    .getByRole("heading", { name: "Machine learning", exact: true })
    .waitFor();
  await desktop.getByText("BUILT-IN DEMO", { exact: true }).first().waitFor();
  await desktop
    .getByRole("img", { name: "Push 4, then 9, Pop returns 9, 4 remains" })
    .waitFor();
  const [download] = await Promise.all([
    desktop.waitForEvent("download"),
    desktop.getByRole("button", { name: "Export SVG" }).click(),
  ]);
  assert.equal(download.suggestedFilename(), "concept-diagram.svg");
  await desktop.getByRole("link", { name: "Practice Arena" }).click();
  await desktop.getByRole("button", { name: "Start practice" }).click();
  await desktop.getByRole("radio", { name: "Newest item" }).check();
  await desktop.getByRole("button", { name: "Submit answers" }).click();
  await desktop.getByRole("heading", { name: "1 / 5 correct" }).waitFor();
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  });
  mobile.on("pageerror", (error) => errors.push(error.message));
  await mobile.goto(base);
  await mobile
    .getByRole("heading", {
      name: "Don't just study technology. Understand it.",
    })
    .waitFor();
  assert.equal(
    await mobile
      .locator(".hero-campus")
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  assert.equal(
    await mobile.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await mobile.screenshot({ path: "../docs/screenshots/landing-mobile.png" });
  await mobile.getByRole("button", { name: "Toggle menu" }).click();
  await mobile
    .getByRole("link", { name: "Explore Subjects", exact: true })
    .click();
  await mobile.getByRole("heading", { name: "Explore subjects" }).waitFor();
  await mobile.getByRole("heading", { name: "Python", exact: true }).waitFor();
  if (process.env.AVIT_BROWSER_MUTATIONS === "1") {
    await desktop.getByRole("link", { name: "Sign In", exact: true }).click();
    await desktop
      .getByRole("button", { name: "Create a student account" })
      .click();
    await desktop
      .getByLabel("Name", { exact: true })
      .fill("Browser Test Learner");
    await desktop
      .getByLabel("Email")
      .fill("browser-" + Date.now() + "@example.test");
    await desktop
      .getByLabel("Password", { exact: true })
      .fill("local-browser-test-only");
    await desktop
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    await desktop
      .getByRole("heading", { name: "Welcome, Browser Test Learner" })
      .waitFor();
    await desktop.goto(base + "/lessons/stacks");
    await desktop.getByRole("button", { name: "Mark complete" }).click();
    await desktop.getByText("Lesson marked complete.").waitFor();
    await desktop.getByRole("button", { name: "Save lesson" }).click();
    await desktop.getByText("Saved to your notebook.").waitFor();
    await desktop.getByRole("link", { name: "Notebook", exact: true }).click();
    await desktop.getByLabel("Title", { exact: true }).fill("Stack notes");
    await desktop
      .getByLabel("Subject", { exact: true })
      .first()
      .fill("Data Structures");
    await desktop
      .getByLabel("Note", { exact: true })
      .fill("A stack is last in, first out.");
    await desktop.getByRole("button", { name: "Save note" }).click();
    await desktop.getByRole("heading", { name: "Stack notes" }).waitFor();
    await desktop.getByRole("link", { name: "Dashboard", exact: true }).click();
    await desktop
      .getByRole("link", { name: "Stacks", exact: true })
      .first()
      .waitFor();
    await desktop.getByRole("link", { name: "Profile", exact: true }).click();
    await desktop.getByRole("button", { name: "Sign out" }).click();
    await desktop
      .getByRole("heading", {
        name: "Don't just study technology. Understand it.",
      })
      .waitFor();
    console.log(
      "Browser mutation checks passed: registration, completion, bookmarking, notebook and sign-out.",
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Browser checks passed: landing, parallax, theme persistence, visualizer playback, diagram export, demo quiz, mobile menu and reduced motion.",
  );
} finally {
  await browser.close();
}
