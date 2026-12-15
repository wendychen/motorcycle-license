import type { Question } from "@/lib/types";

const NEG =
  /何者錯誤|何者為非|何者不正確|下列何者錯|錯誤的是|何者不妥|不適當者|何者不當/;

export type Explain = {
  kind: "figure" | "negation" | "number" | "plain";
  hard: boolean;
  lead: string;
  why: string;
  remember: string | null;
};

function tidy(s: string) {
  return s.replace(/\s+/g, "").replace(/[。．.]$/, "");
}

function clip(s: string, n: number) {
  const t = tidy(s);
  return t.length > n ? `${t.slice(0, n)}…` : t;
}

export function numbersIn(s: string): string[] {
  return [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]);
}

export function competingNumbers(q: Question): { keep: string[]; decoys: string[] } | null {
  const keep = [...new Set(numbersIn(q.options[q.answer - 1]))];
  const decoys = [
    ...new Set(
      q.options
        .filter((_, i) => i !== q.answer - 1)
        .flatMap(numbersIn)
        .filter((n) => !keep.includes(n)),
    ),
  ];
  if (!keep.length || !decoys.length) return null;
  return { keep, decoys };
}

export function isHard(q: Question): boolean {
  if (!q.stem) return true;
  if (NEG.test(q.stem)) return true;
  return competingNumbers(q) !== null;
}

export function explain(q: Question): Explain {
  const correct = q.options[q.answer - 1];
  const wrongs = q.options.filter((_, i) => i !== q.answer - 1);
  const nums = competingNumbers(q);
  const remember = nums
    ? `先記 ${nums.keep.join("、")}，不要記成 ${nums.decoys.join("、")}。`
    : null;

  if (!q.stem) {
    return {
      kind: "figure",
      hard: true,
      lead: `本題正確答案是「${tidy(correct)}」。`,
      why: `請依官方題庫第 ${q.id} 題的原始圖示判讀；不要把正解與「${clip(wrongs[0], 28)}」或「${clip(wrongs[1], 28)}」混淆。`,
      remember,
    };
  }

  if (NEG.test(q.stem)) {
    return {
      kind: "negation",
      hard: true,
      lead: "這題要你挑錯誤的那一句，不是挑最順口的那一句。",
      why: `錯誤敘述是「${clip(correct, 90)}」。另外兩項是法規允許或要求的做法。`,
      remember,
    };
  }

  if (nums) {
    return {
      kind: "number",
      hard: true,
      lead: `應選「${clip(correct, 90)}」。`,
      why: `另外兩個選項把關鍵數字或條件換掉了：「${clip(wrongs[0], 36)}」、「${clip(wrongs[1], 36)}」。`,
      remember,
    };
  }

  return {
    kind: "plain",
    hard: false,
    lead: `應選「${clip(correct, 90)}」。`,
    why: `不要選成「${clip(wrongs[0], 40)}」或「${clip(wrongs[1], 40)}」，那兩項和正解不是同一件事。`,
    remember: null,
  };
}
