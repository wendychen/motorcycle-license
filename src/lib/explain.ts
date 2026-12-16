import type { Question } from "@/lib/types";

const NEG =
  /何者錯誤|何者為非|何者不正確|下列何者錯|錯誤的是|何者不妥|不適當者|何者不當/;

export type Explain = {
  kind: "figure" | "negation" | "number" | "plain";
  hard: boolean;
  lead: string;
};

function tidy(s: string) {
  return s.replace(/\s+/g, "").replace(/[。．.]$/, "");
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
  const nums = competingNumbers(q);
  const kind = !q.stem ? "figure" : NEG.test(q.stem) ? "negation" : nums ? "number" : "plain";

  return {
    kind,
    hard: isHard(q),
    lead: `正確答案：${tidy(q.options[q.answer - 1])}。`,
  };
}
