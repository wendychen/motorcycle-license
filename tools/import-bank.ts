/**
 * Import the official motorcycle written-test bank into src/data/questions.json.
 *
 *   npm run import-bank -- path/to/bank.pdf      (needs `mutool` from MuPDF on PATH)
 *   npm run import-bank -- path/to/bank.txt      (output of `mutool draw -F txt bank.pdf`)
 *
 * Prints which questions were added, removed or changed compared with the current
 * data, so a new bank version can be reviewed before committing.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseBank, type ParsedQuestion } from "./parse-bank.ts";

const OUT = new URL("../src/data/questions.json", import.meta.url);

const input = process.argv[2];
if (!input) {
  console.error("usage: npm run import-bank -- <bank.pdf | bank.txt>");
  process.exit(1);
}

const text = input.endsWith(".pdf")
  ? execFileSync("mutool", ["draw", "-F", "txt", "-o", "-", input], { encoding: "utf8" })
  : readFileSync(input, "utf8");

const { questions, warnings } = parseBank(text);
if (warnings.length) {
  console.error(`Parse warnings (fix before committing):\n  ${warnings.join("\n  ")}`);
  process.exitCode = 1;
}

const previous: ParsedQuestion[] = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : [];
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
console.log(`Wrote ${questions.length} questions to src/data/questions.json`);
console.log(`  added:          ${list(added)}`);
console.log(`  removed:        ${list(removed)}`);
console.log(`  text changed:   ${list(changed)}`);
console.log(`  answer changed: ${list(answerChanged)}`);
