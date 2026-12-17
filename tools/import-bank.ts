/**
 * Import the official motorcycle written-test bank into src/data/.
 *
 *   npm run import-bank -- path/to/bank.pdf          Chinese bank → questions.json
 *   npm run import-bank -- --en path/to/bank-en.pdf  English edition → questions.en.json
 *
 * PDFs need `mutool` (MuPDF) on PATH; a .txt from `mutool draw -F txt` also works.
 *
 * Prints which questions were added, removed or changed compared with the current
 * data, so a new bank version can be reviewed before committing.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseBank, parseEnglishBank, type ParsedTranslation } from "./parse-bank.ts";

const english = process.argv[2] === "--en";
const input = process.argv[english ? 3 : 2];
if (!input) {
  console.error("usage: npm run import-bank -- [--en] <bank.pdf | bank.txt>");
  process.exit(1);
}
const ZH = new URL("../src/data/questions.json", import.meta.url);
const OUT = english ? new URL("../src/data/questions.en.json", import.meta.url) : ZH;
const outName = english ? "questions.en.json" : "questions.json";

const text = input.endsWith(".pdf")
  ? execFileSync("mutool", ["draw", "-F", "txt", "-o", "-", input], { encoding: "utf8" })
  : readFileSync(input, "utf8");

const { questions, warnings } = (english ? parseEnglishBank : parseBank)(text);

// The English edition must be a translation of the same bank: same ids, same answers.
if (english) {
  const zh: ParsedTranslation[] = JSON.parse(readFileSync(ZH, "utf8"));
  const zhById = new Map(zh.map((q) => [q.id, q]));
  for (const q of questions) {
    const source = zhById.get(q.id);
    if (!source) warnings.push(`#${q.id}: not in the Chinese bank`);
    else if (source.answer !== q.answer) {
      warnings.push(`#${q.id}: English answer ${q.answer} ≠ Chinese answer ${source.answer}`);
    }
  }
  for (const q of zh)
    if (!questions.some((e) => e.id === q.id)) warnings.push(`#${q.id}: missing in English`);
}

if (warnings.length) {
  console.error(`Parse warnings (fix before committing):\n  ${warnings.join("\n  ")}`);
  process.exitCode = 1;
}

const previous: ParsedTranslation[] = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : [];
const before = new Map(previous.map((q) => [q.id, q]));
const after = new Map(questions.map((q) => [q.id, q]));
const added = questions.filter((q) => !before.has(q.id)).map((q) => q.id);
const removed = previous.filter((q) => !after.has(q.id)).map((q) => q.id);
const changed = questions
  .filter((q) => before.has(q.id) && JSON.stringify(before.get(q.id)) !== JSON.stringify(q))
  .map((q) => q.id);
const answerChanged = changed.filter((id) => before.get(id)!.answer !== after.get(id)!.answer);

// One question per line keeps git diffs between bank versions readable.
writeFileSync(OUT, "[\n" + questions.map((q) => JSON.stringify(q)).join(",\n") + "\n]\n");

const list = (ids: number[]) =>
  !ids.length
    ? "none"
    : ids.length > 20
      ? `${ids.length} (${ids.slice(0, 20).join(", ")}, …)`
      : ids.join(", ");
console.log(`Wrote ${questions.length} questions to src/data/${outName}`);
console.log(`  added:          ${list(added)}`);
console.log(`  removed:        ${list(removed)}`);
console.log(`  text changed:   ${list(changed)}`);
console.log(`  answer changed: ${list(answerChanged)}`);
