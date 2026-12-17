/**
 * Two-device sync test for the admin account. Needs the dev server and ADMIN_PASSWORD in
 * .env.local. Uses the "admin-local" sync row, never the production one.
 *
 *   npm run dev
 *   npm run test:sync -- http://localhost:3000
 */
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const env = readFileSync(".env.local", "utf8");
const password = env.match(/^ADMIN_PASSWORD="?([^"\n]+)"?/m)[1];
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const KEY = "motorcycle-license-1151-v1";
const b = await chromium.launch();
const errors = [];
const results = [];
const ok = (name, cond, detail = "") =>
  results.push(`${cond ? "✓" : "✗"} ${name} ${cond ? "" : detail}`);

async function device(name) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addCookies([{ name: "lang", value: "en", domain: "localhost", path: "/" }]);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  return { ctx, p };
}
async function signIn(p, pw) {
  await p.goto(base + "/admin", { waitUntil: "networkidle" });
  await p.getByLabel("Password").fill(pw);
  await p.getByRole("button", { name: "Sign in" }).click();
}
const stats = (p) =>
  p.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "{}")?.state?.stats ?? {}, KEY);

const d1 = await device("d1");
await signIn(d1.p, "wrong-password");
// The server waits ~0.6 s before rejecting, to slow down guessing.
const rejected = await d1.p
  .getByRole("alert")
  .filter({ hasText: "Wrong username or password" })
  .waitFor({ timeout: 5000 })
  .then(
    () => true,
    () => false,
  );
ok("wrong password is rejected", rejected);
await signIn(d1.p, password);
await d1.p.getByText("Signed in as admin").waitFor();
await d1.p.getByText(/^Synced/).waitFor({ timeout: 15000 });
ok("admin signs in and syncs", true);

const q1 = 100 + Math.floor(Math.random() * 300);
await d1.p.goto(`${base}/practice?mode=one&id=${q1}&n=1`, { waitUntil: "networkidle" });
await d1.p.keyboard.press("1");
await d1.p.waitForTimeout(5000); // debounce 3 s + upload

const d2 = await device("d2");
await signIn(d2.p, password);
await d2.p.getByText(/^Synced/).waitFor({ timeout: 15000 });
const s2 = await stats(d2.p);
ok(
  "second device receives the first device's progress",
  !!s2[q1],
  `q1=${q1} keys=${Object.keys(s2).length}`,
);

const q2 = q1 + 1;
await d2.p.goto(`${base}/practice?mode=one&id=${q2}&n=1`, { waitUntil: "networkidle" });
await d2.p.keyboard.press("2");
await d2.p.waitForTimeout(5000);

await d1.p.goto(base + "/admin", { waitUntil: "networkidle" });
await d1.p.getByRole("button", { name: "Sync now" }).click();
await d1.p.getByText(/^Synced/).waitFor({ timeout: 15000 });
await d1.p.waitForTimeout(500);
const s1 = await stats(d1.p);
ok(
  "first device merges in the second device's answer, keeping its own",
  !!s1[q1] && !!s1[q2],
  `q1=${!!s1[q1]} q2=${!!s1[q2]}`,
);

// Admin writes an explanation; it is saved to the database and shown after a reload.
const note = `Test explanation ${Date.now()}`;
await d1.p.goto(`${base}/practice?mode=one&id=1&n=1`, { waitUntil: "networkidle" });
await d1.p.keyboard.press("2");
await d1.p.getByRole("button", { name: /^(Write one|Edit)$/ }).click();
await d1.p.getByLabel("English", { exact: true }).fill(note);
await d1.p.getByRole("button", { name: "Save" }).click();
await d1.p.getByText(note).waitFor({ timeout: 10000 });
await d1.p.reload({ waitUntil: "networkidle" });
await d1.p.keyboard.press("2");
const persisted = await d1.p
  .getByText(note)
  .waitFor({ timeout: 10000 })
  .then(
    () => true,
    () => false,
  );
ok("admin's explanation is saved and shown after reload", persisted);
await d1.p.goto(base + "/admin", { waitUntil: "networkidle" });

await d1.p.getByRole("button", { name: "Sign out" }).click();
await d1.p.getByRole("button", { name: "Sign in" }).waitFor();
ok("sign out returns to the sign-in form", true);

await b.close();
if (results.some((r) => r.startsWith("✗")) || errors.length) process.exitCode = 1;
console.log(results.join("\n"));
console.log(errors.length ? errors : "no page errors");
