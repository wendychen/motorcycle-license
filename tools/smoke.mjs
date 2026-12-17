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
const ROUTES = [
  "/",
  "/hub",
  "/mistakes",
  "/admin",
  "/scenes",
  "/practice",
  "/exam",
  "/sheet",
  "/hazard",
];
const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  mobile: { width: 390, height: 844 },
};
const STORE_KEY = "motorcycle-license-1151-v1";
mkdirSync("screenshots", { recursive: true });

const failures = [];
const fail = (msg) => {
  failures.push(msg);
  console.log(`  ✗ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);
const check = (ok, okMsg, failMsg) => (ok ? pass(okMsg) : fail(failMsg));

// Software WebGL so the 3D hero renders (and is checked) on machines without a GPU.
const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

const host = new URL(base).hostname;

async function newPage(viewport, { locale, acceptLanguage } = {}) {
  const context = await browser.newContext({
    viewport,
    ...(acceptLanguage ? { extraHTTPHeaders: { "accept-language": acceptLanguage } } : {}),
  });
  if (locale) await context.addCookies([{ name: "lang", value: locale, domain: host, path: "/" }]);
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return { page, errors };
}

const CJK = /[\u4e00-\u9fff]/;

for (const locale of ["zh-TW", "en"])
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    console.log(`\n${name} · ${locale}`);
    for (const route of ROUTES) {
      const { page, errors } = await newPage(viewport, { locale });
      await page.goto(base + route, { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      const text = (await page.locator("main").innerText()).trim();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      const slug = route === "/" ? "home" : route.slice(1);
      await page.screenshot({ path: `screenshots/${name}-${locale}-${slug}.png`, fullPage: false });
      // English pages should contain no Chinese once the language menu (named in each language) is excluded.
      const strayChinese = locale === "en" && CJK.test(text);
      if (text.length < 20) fail(`${route}: page looks blank`);
      else if (strayChinese)
        fail(
          `${route}: Chinese text on the English page: ${text.match(/.{0,20}[\u4e00-\u9fff]+.{0,20}/)?.[0]}`,
        );
      else if (errors.length) fail(`${route}: console errors: ${errors.join(" | ")}`);
      else if (overflow > 1) fail(`${route}: ${overflow}px horizontal overflow`);
      else pass(route);
      await page.close();
    }
  }

console.log("\ninteractions");

// First visit follows the browser language; the language menu switches and the choice sticks.
{
  const { page, errors } = await newPage(VIEWPORTS.mobile, { acceptLanguage: "en-US,en;q=0.9" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  check(
    (await page.getAttribute("html", "lang")) === "en",
    "English browser gets English on first visit",
    `first visit lang=${await page.getAttribute("html", "lang")}`,
  );
  await page.getByRole("button", { name: /^Language/ }).click();
  await page.getByRole("menuitemradio", { name: "繁體中文" }).click();
  await page.waitForFunction(() => document.documentElement.lang === "zh-Hant-TW");
  const heading = await page.locator("h1").first().innerText();
  await page.reload({ waitUntil: "networkidle" });
  const afterReload = await page.getAttribute("html", "lang");
  check(
    CJK.test(heading) && afterReload === "zh-Hant-TW" && !errors.length,
    "language menu switches to Chinese and remembers it",
    `heading=${heading} lang after reload=${afterReload} ${errors.join(" ")}`,
  );
  await page.close();
}

// Switching language mid-practice keeps the current question and answer.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "zh-TW" });
  await page.goto(base + "/practice?mode=one&id=1&n=1", { waitUntil: "networkidle" });
  await page.keyboard.press("2");
  await page.getByRole("button", { name: /^語言/ }).click();
  await page.getByRole("menuitemradio", { name: "English" }).click();
  await page.getByText("shoulder").waitFor();
  const kept = await page.getByText("Correct", { exact: true }).isVisible();
  check(
    kept && !errors.length,
    "switching language keeps the answered question",
    `kept=${kept} ${errors.join(" ")}`,
  );
  await page.close();
}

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
  check(
    current?.startsWith("第 2 題"),
    "exam auto-advances after a choice",
    `exam stayed on ${current}`,
  );
  await page.close();
}

// 3D hero: renders a canvas, and a thumbnail switches the scene.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.locator("main canvas").first().waitFor({ timeout: 30_000 });
  await page.getByRole("button", { name: "Railway crossing" }).click();
  const pressed = await page
    .getByRole("button", { name: "Railway crossing" })
    .getAttribute("aria-pressed");
  const link = await page.getByRole("link", { name: /^Practise this scene/ }).getAttribute("href");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/hero-railway.png" });
  check(
    pressed === "true" && link?.includes("place=railway") && !errors.length,
    "3D hero renders and thumbnails switch scenes",
    `pressed=${pressed} link=${link} ${errors.join(" | ")}`,
  );
  await page.close();
}

// Overlay: related-question labels appear and open that spot's practice set.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.locator("main canvas").first().waitFor({ timeout: 30_000 });
  await page.getByRole("button", { name: "Related questions" }).click();
  const label = page.getByRole("button", { name: /^Crosswalk|^Lanes & markings/ }).first();
  await label.waitFor({ timeout: 15_000 });
  // Labels follow the camera; let the opening fly-in settle before clicking one.
  await page.waitForTimeout(6000);
  await page
    .getByRole("button", { name: /^Lanes & markings · practise \d+$/ })
    .first()
    .click({ force: true });
  await page.waitForURL(/mode=spot/);
  check(
    page.url().includes("place=city-street%2Flanes") && !errors.length,
    "overlay labels open that spot's practice set",
    `url=${page.url()} ${errors.join(" | ")}`,
  );
  await page.close();
}

// Related-questions panel can be dragged out of the way and stays there after a reload.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Related questions" }).click();
  const handle = page.getByRole("button", { name: /^Drag to move the panel/ });
  const before = await handle.boundingBox();
  await page.mouse.move(before.x + 40, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(1100, 120, { steps: 8 });
  await page.mouse.up();
  const after = await handle.boundingBox();
  await page.screenshot({ path: "screenshots/panel-dragged.png" });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Related questions" }).click();
  const reloaded = await page
    .getByRole("button", { name: /^Drag to move the panel/ })
    .boundingBox();
  check(
    after.y < before.y - 200 &&
      after.x > before.x + 300 &&
      Math.abs(reloaded.x - after.x) < 2 &&
      !errors.length,
    "related-questions panel drags and keeps its place",
    `before=${JSON.stringify(before)} after=${JSON.stringify(after)} reloaded=${JSON.stringify(reloaded)}`,
  );
  await page.close();
}

// Fit all: with the overlay on, every label is on screen and clear of our controls (phone).
{
  const { page, errors } = await newPage(VIEWPORTS.mobile, { locale: "en" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.locator("main canvas").first().waitFor({ timeout: 30_000 });
  await page.getByRole("button", { name: "Garage & before you ride", exact: true }).click();
  await page.getByRole("button", { name: "Related questions" }).click();
  await page.waitForTimeout(7000);
  const W = VIEWPORTS.mobile.width;
  const bottom = (await page.getByRole("button", { name: "Related questions" }).boundingBox()).y;
  const labels = page.getByRole("button", { name: /· practise \d+$/ });
  const n = await labels.count();
  let visible = 0;
  for (let i = 0; i < n; i++) {
    const bb = await labels.nth(i).boundingBox();
    if (bb && bb.x >= 0 && bb.y >= 0 && bb.x + bb.width <= W && bb.y + bb.height <= bottom)
      visible++;
  }
  check(
    n > 0 && visible === n && !errors.length,
    "fit all shows every label on a phone",
    `${visible}/${n}`,
  );
  await page.close();
}

// Explore: interface hides, Done brings it back.
{
  const { page } = await newPage(VIEWPORTS.mobile, { locale: "en" });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Explore" }).click();
  const hidden = !(await page.getByRole("button", { name: "Menu" }).isVisible());
  await page.getByRole("button", { name: "Done" }).click();
  const back = await page.getByRole("button", { name: "Menu" }).isVisible();
  check(
    hidden && back,
    "explore mode hides the interface and Done restores it",
    `hidden=${hidden} back=${back}`,
  );
  await page.close();
}

// Export then import restores progress.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/hub", { waitUntil: "networkidle" });
  await page.evaluate((key) => {
    const state = {
      stats: { 9: { seen: 1, right: 0, wrong: 1, streak: 0 } },
      bookmarks: { 9: true },
      memos: { 9: "memo" },
      exams: [],
      daily: {},
      plan: { classStart: "", classEnd: "", writtenExam: "", skillExam: "", perDay: 30 },
    };
    localStorage.setItem(key, JSON.stringify({ state, version: 2 }));
  }, STORE_KEY);
  await page.reload({ waitUntil: "networkidle" });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export progress" }).click(),
  ]);
  const path = await download.path();
  await page.evaluate((key) => localStorage.removeItem(key), STORE_KEY);
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('input[type="file"]').setInputFiles(path);
  await page.getByRole("button", { name: "Replace" }).click();
  const memo = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "{}")?.state?.memos?.[9],
    STORE_KEY,
  );
  check(
    memo === "memo" && !errors.length,
    "progress export and import round-trip",
    `memo=${memo} ${errors.join(" | ")}`,
  );
  await page.close();
}

// Single question picked from a scene spot: next walks that spot's list, Back returns to the map.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/scenes", { waitUntil: "networkidle" });
  await page
    .locator("#railway")
    .getByRole("link", { name: /^Q\d+ · not practised yet$/ })
    .first()
    .click();
  await page.waitForURL(/mode=one/);
  const first = Number(new URL(page.url()).searchParams.get("id"));
  const position = await page.getByText(/^1 \/ \d+$/).innerText();
  await page.keyboard.press("1");
  await page.getByRole("button", { name: /^Next$/ }).click();
  await page.waitForFunction(
    (id) => new URL(location.href).searchParams.get("id") !== String(id),
    first,
  );
  const second = Number(new URL(page.url()).searchParams.get("id"));
  await page.getByRole("button", { name: "Back" }).click();
  await page.waitForURL(/\/scenes/);
  const label = await page
    .getByRole("link", { name: new RegExp(`^Q${first} · practised 1 time`) })
    .count();
  check(
    position.startsWith("1 /") && second !== first && label > 0 && !errors.length,
    "single question: next walks the spot, Back returns, map shows practice count",
    `first=${first} second=${second} position=${position} label=${label} ${errors.join(" | ")}`,
  );
  await page.close();
}

// Phase 7/8: explanation and rule note after answering; review set; printable mistakes.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/practice?mode=one&id=572&n=1", { waitUntil: "networkidle" });
  await page.keyboard.press("2");
  const explained = await page.getByRole("heading", { name: "Explanation" }).first().isVisible();
  await page.goto(base + "/practice?mode=one&id=17&n=1", { waitUntil: "networkidle" });
  await page.keyboard.press("1");
  const ruleNote = await page
    .getByText(/depends on a legal number/)
    .first()
    .isVisible();
  await page.evaluate((key) => {
    const old = Date.now() - 10 * 86_400_000;
    const stats = {
      77: { seen: 1, right: 1, wrong: 0, streak: 1, last: old },
      88: { seen: 2, right: 0, wrong: 2, streak: 0, last: old },
    };
    const plan = { classStart: "", classEnd: "", writtenExam: "", skillExam: "", perDay: 30 };
    localStorage.setItem(
      key,
      JSON.stringify({
        state: {
          stats,
          bookmarks: {},
          memos: { 88: "check the 30 m rule" },
          exams: [],
          daily: {},
          plan,
        },
        version: 2,
      }),
    );
  }, STORE_KEY);
  await page.goto(base + "/practice?mode=review&n=30", { waitUntil: "networkidle" });
  const review = await page
    .getByText(/Official Q(77|88)\b/)
    .first()
    .isVisible();
  await page.goto(base + "/mistakes", { waitUntil: "networkidle" });
  const mistakes =
    (await page.getByText(/^Q88/).first().isVisible()) &&
    (await page.getByText("check the 30 m rule").isVisible()) &&
    (await page.getByRole("button", { name: /Print/ }).isVisible());
  check(
    explained && ruleNote && review && mistakes && !errors.length,
    "explanations, rule notes, review set and printable mistakes work",
    `explained=${explained} rule=${ruleNote} review=${review} mistakes=${mistakes} ${errors.join(" | ")}`,
  );
  await page.close();
}

// Scene map: a hotspot's practice link starts a session with exactly its questions.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/scenes", { waitUntil: "networkidle" });
  const link = page
    .locator("#railway")
    .getByRole("link", { name: /^Practise \d+$/ })
    .first();
  const expected = Number((await link.innerText()).match(/\d+/)[0]);
  await link.click();
  await page.waitForURL(/mode=spot/);
  const counter = await page.getByText(/^1 \/ \d+$/).innerText();
  check(
    counter === `1 / ${expected}` && !errors.length,
    "hotspot practice includes all of its questions",
    `expected ${expected}, got "${counter}" ${errors.join(" ")}`,
  );
  await page.close();
}

// Reference photos: caption before answering, tip after; hidden in the mock exam.
{
  const { page, errors } = await newPage(VIEWPORTS.desktop, { locale: "en" });
  await page.goto(base + "/practice?mode=one&id=715&n=1", { waitUntil: "networkidle" });
  // The panel exists twice (sidebar on desktop, below the question on phones); count what's visible.
  const photos = await page
    .getByRole("region", { name: "See it on the road" })
    .locator("img")
    .filter({ visible: true })
    .count();
  const tipBefore = await page
    .getByText(/^To overtake:/)
    .filter({ visible: true })
    .count();
  await page.keyboard.press("1");
  const tipAfter = await page
    .getByText(/^To overtake:/)
    .filter({ visible: true })
    .count();
  check(
    photos === 2 && tipBefore === 0 && tipAfter === 1 && !errors.length,
    "question photos show, with tips only after answering",
    `photos=${photos} tipBefore=${tipBefore} tipAfter=${tipAfter} ${errors.join(" | ")}`,
  );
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
