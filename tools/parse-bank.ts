/**
 * Parser for the Highway Bureau motorcycle written-test bank, from the plain
 * text that `mutool draw -F txt bank.pdf` produces. Pure function so it can be
 * unit-tested without the PDF.
 */

export type ParsedQuestion = {
  id: number;
  answer: 1 | 2 | 3;
  stem: string;
  options: [string, string, string];
  arch: "arch1" | "arch2" | "arch3";
  topic: string;
};

const ARCH_TITLES: Record<string, ParsedQuestion["arch"]> = {
  正確觀念與態度: "arch1",
  主動停讓文化: "arch2",
  安全駕駛能力: "arch3",
};

const NOISE = [
  /^—\s*\d+\s*—$/, // page number
  /^━+$/,
  /^題號 答案$/,
  /^題目內容$/,
  /^機車駕照筆試題庫/,
  /^【 題庫索引 】$/,
  /^分類$/,
];

const CJK = "\\u3000-\\u303f\\u3400-\\u9fff\\uff00-\\uffef";
const CJK_GAP = new RegExp(`(?<=[${CJK}])\\s+(?=[${CJK}])`, "g");

/** Collapse whitespace and drop the spaces PDF extraction puts between CJK characters. */
export function normalizeText(s: string): string {
  return s
    .replace(/\s+/g, " ")
    .replace(CJK_GAP, "")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s+([，。、？！：；])/g, "$1")
    .trim();
}

/** Strip trailing sentence punctuation that the bank applies inconsistently to options. */
function tidyOption(s: string): string {
  return normalizeText(s).replace(/[。．.]+$/, "");
}

export function parseBank(text: string): { questions: ParsedQuestion[]; warnings: string[] } {
  const rawLines = text.split(/\r?\n/).map((l) => l.trim());
  const warnings: string[] = [];

  // A sub-topic heading is the last meaningful line before a "題號 答案" table header.
  const headings = new Set<string>();
  for (let i = 0; i < rawLines.length; i++) {
    if (rawLines[i] !== "題號 答案") continue;
    for (let j = i - 1; j >= 0; j--) {
      const l = rawLines[j];
      if (!l) continue;
      if (NOISE.some((re) => re.test(l))) break;
      if (!/^\d+$/.test(l) && !l.startsWith("(")) headings.add(l);
      break;
    }
  }

  const lines = rawLines.filter((l) => l && !NOISE.some((re) => re.test(l)));
  const questions: ParsedQuestion[] = [];
  let arch: ParsedQuestion["arch"] | null = null;
  let topic = "";
  let expected = 1;
  let current: { id: number; answer: 1 | 2 | 3; body: string[] } | null = null;

  const flush = () => {
    if (!current || !arch) return;
    // Option markers appear as (1), （1）, （1) or (1） in the source.
    const body = current.body.join("\n").replace(/[（(]\s*([123])\s*[）)]/g, "($1)");
    const first = body.search(/\(1\)/);
    if (first < 0) {
      warnings.push(`#${current.id}: no options found`);
      current = null;
      return;
    }
    const stem = normalizeText(body.slice(0, first));
    const opts = body
      .slice(first)
      .split(/\(([123])\)/)
      .slice(1);
    const options: string[] = [];
    for (let k = 0; k < opts.length; k += 2) options[Number(opts[k]) - 1] = tidyOption(opts[k + 1]);
    if (options.length !== 3 || options.some((o) => !o)) {
      warnings.push(`#${current.id}: expected 3 options, got ${JSON.stringify(options)}`);
    }
    questions.push({
      id: current.id,
      answer: current.answer,
      stem,
      options: options as [string, string, string],
      arch,
      topic,
    });
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line in ARCH_TITLES && !headings.has(line)) {
      // Arch titles also appear once in the index at the top, before any question.
      flush();
      arch = ARCH_TITLES[line];
      continue;
    }
    if (headings.has(line)) {
      flush();
      topic = line;
      continue;
    }
    // The answer usually sits on its own line, but occasionally shares it with the stem.
    const answerLine = /^([123])(?:\s+(.*))?$/.exec(lines[i + 1] ?? "");
    if (line === String(expected) && answerLine) {
      flush();
      current = {
        id: expected,
        answer: Number(answerLine[1]) as 1 | 2 | 3,
        body: answerLine[2] ? [answerLine[2]] : [],
      };
      expected += 1;
      i += 1;
      continue;
    }
    if (current) current.body.push(line);
  }
  flush();

  return { questions, warnings };
}
