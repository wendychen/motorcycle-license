/**
 * Renders every 3D scene to images in public/scenes/ (hero posters and thumbnails) and
 * the share card public/og.jpg. Run against the dev server after changing a scene:
 *
 *   npm run dev
 *   npm run render-scenes -- http://localhost:3000 [sceneId…]
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const only = process.argv.slice(3);
const SCENES = [
  "intersection",
  "city-street",
  "open-road",
  "mountain",
  "railway",
  "night-rain",
  "parking",
  "accident",
  "checkpoint",
  "garage",
];
const SHOTS = [
  { suffix: "", w: 1280, h: 720, quality: 82 },
  { suffix: "-thumb", w: 448, h: 280, quality: 80 },
];

mkdirSync("public/scenes", { recursive: true });
// Software WebGL so this works on machines without a GPU.
const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

async function shoot(scene, w, h, path, quality) {
  await page.goto(`${base}/scene-shot?scene=${scene}&w=${w}&h=${h}`, { waitUntil: "networkidle" });
  await page.waitForFunction((s) => window.__sceneReady === s, scene, { timeout: 120_000 });
  await page.locator("#scene-shot").screenshot({ path, type: "jpeg", quality });
  console.log(`  ${path}`);
}

for (const scene of only.length ? only : SCENES) {
  for (const { suffix, w, h, quality } of SHOTS) {
    await shoot(scene, w, h, `public/scenes/${scene}${suffix}.jpg`, quality);
  }
}
if (!only.length || only.includes("intersection"))
  await shoot("intersection", 1200, 630, "public/og.jpg", 85);

await browser.close();
if (errors.length) {
  console.error(`Page errors:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
