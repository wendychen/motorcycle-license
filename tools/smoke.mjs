/**
 * Browser smoke test: renders every page on desktop and mobile, fails on console
 * errors or horizontal overflow, and checks a few interactions that have regressed.
 *
 *   npm run dev        (or: npm run build && npm run preview)
 *   npm run smoke -- http://localhost:3000
 *
 * Screenshots go to screenshots/ (gitignored).
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const ROUTES = ["/", "/practice", "/exam", "/sheet", "/hazard"];
const VIEWPORTS = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };
const STORE_KEY = "motorcycle-license-1151-v1";
mkdirSync("screenshots", { recursive: true });

const failures = [];
const fail = (msg) => {
  failures.push(msg);
  console.log(`  ✗ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);
const check = (ok, okMsg, failMsg) => (ok ? pass(okMsg) : fail(failMsg));

const browser = await chromium.launch();

async function newPage(viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { page, errors };
}

for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  console.log(`\n${name}`);
  for (const route of ROUTES) {
    const { page, errors } = await newPage(viewport);
    await page.goto(base + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const text = (await page.locator("main").innerText()).trim();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    const slug = route === "/" ? "home" : route.slice(1);
    await page.screenshot({ path: `screenshots/${name}-${slug}.png`, fullPage: false });
    if (text.length < 20) fail(`${route}: page looks blank`);
    else if (errors.length) fail(`${route}: console errors: ${errors.join(" | ")}`);
    else if (overflow > 1) fail(`${route}: ${overflow}px horizontal overflow`);
    else pass(route);
    await page.close();
  }
}

console.log("\ninteractions");

// Saved mistakes must show up on a direct load (progress used to load after questions were picked).
{
  const { page, errors } = await newPage(VIEWPORTS.desktop);
  await page.goto(base + "/");
  await page.evaluate((key) => {
    // v0 format, which also exercises the storage migration.
    const state = {
      stats: { 5: { seen: 2, right: 0, wrong: 2 } },
      bookmarks: {},
      memos: {},
      exams: [],
    };
    localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
  }, STORE_KEY);
  await page.goto(base + "/practice?mode=mistakes&n=20", { waitUntil: "networkidle" });
  const ok = await page.getByText("官方題號 5", { exact: false }).isVisible();
  check(
    ok && !errors.length,
    "mistakes book survives a reload",
    `mistakes book empty on reload ${errors.join(" ")}`,
  );
  await page.close();
}

// Pressing Enter on a focused button in the exam must not submit the exam.
{
  const { page } = await newPage(VIEWPORTS.desktop);
  await page.goto(base + "/exam", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^第 2 題/ }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const confirm = await page.getByRole("alertdialog").count();
  const result = await page.getByText("文字題練習結果").count();
  check(!confirm && !result, "Enter does not submit the exam", "Enter submitted the exam");
  await page.close();
}

// Exam: choosing an option moves to the next question.
{
  const { page } = await newPage(VIEWPORTS.desktop);
  await page.goto(base + "/exam", { waitUntil: "networkidle" });
  await page.keyboard.press("1");
  await page.waitForTimeout(700);
  const current = await page.locator('[aria-current="step"]').getAttribute("aria-label");
  check(current?.startsWith("第 2 題"), "exam auto-advances after a choice", `exam stayed on ${current}`);
  await page.close();
}

// Practice: answering reveals feedback and records progress.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop);
  await page.goto(base + "/practice?mode=one&id=1&n=1", { waitUntil: "networkidle" });
  await page.keyboard.press("2");
  const feedback = await page.getByText("答對", { exact: false }).first().isVisible();
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "{}")?.state?.stats?.[1],
    STORE_KEY,
  );
  check(
    feedback && saved?.right === 1 && !errors.length,
    "practice answer reveals feedback and is saved",
    `practice answer not recorded: ${JSON.stringify(saved)} ${errors.join(" ")}`,
  );
  await page.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} failure(s)` : "\nall checks passed");
process.exit(failures.length ? 1 : 0);
