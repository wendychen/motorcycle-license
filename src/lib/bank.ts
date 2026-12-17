import rawQuestions from "@/data/questions.json";
import { questionImages } from "@/data/question-images";
import { competingNumbers, isHard } from "@/lib/explain";
import { needsReview } from "@/lib/progress";
import type { ArchId, PracticeMode, PracticeSearch, Question, Stat } from "@/lib/types";

const questionBank: Question[] = (rawQuestions as unknown as Omit<Question, "image">[]).map(
  (question) => ({
    ...question,
    image: questionImages[question.id],
  }),
);

export const BANK_NOTE = "交通部公路局機車駕照筆試題庫（115.1 版）";
export const BANK_SOURCE_URL =
  "https://ws.thb.gov.tw/Download.ashx?u=LzAwMS9VcGxvYWQvNDM2L3JlbGZpbGUvMTI4MjMvMjg5NzYwLzY0YjU0ODk2LWZlMDctNDZiNS1iNzVkLWY5ZmIxZGUwMTM1Zi5wZGY%3d&n=5qmf6LuK6aeV54Wn562G6Kmm6aGM5bqrKOWFqOmDqDgwNOmhjCktMTE1MDIxOC5wZGY%3d&icon=..pdf";
export const MOTC_RULES_URL = "https://motclaw.motc.gov.tw/";
export const TEXT_BANK_TOTAL = questionBank.length;
export const OFFICIAL_EXAM_URL = "https://www.mvdis.gov.tw/";
export const EXAM_COUNT = 35;
export const EXAM_SECONDS = 30 * 60;

export const ARCHES: {
  id: ArchId;
  numeral: string;
  title: string;
  blurb: string;
  examShare: number;
  examQuestions: number;
  from: number;
  to: number;
}[] = [
  {
    id: "arch1",
    numeral: "一",
    title: "正確觀念與態度",
    blurb: "交通觀念、駕駛態度與法規知識",
    examShare: 24,
    examQuestions: 12,
    from: 1,
    to: 480,
  },
  {
    id: "arch2",
    numeral: "二",
    title: "主動停讓文化",
    blurb: "路口停讓、行人安全與大型車風險",
    examShare: 24,
    examQuestions: 12,
    from: 481,
    to: 572,
  },
  {
    id: "arch3",
    numeral: "三",
    title: "安全駕駛能力",
    blurb: "車距、燈光、事故處置與行車安全",
    examShare: 22,
    examQuestions: 11,
    from: 573,
    to: 808,
  },
];

export const HAZARD_VIDEOS = [
  "https://space2.thb.gov.tw/d/s/18RCOJhYA7zb0ddUn5cirG3IEQPtV5q3/w0XjZBCrh6cqzzFZIhd5a-DpOcCtAxnM-ibGA2PqiOw0",
  "https://space2.thb.gov.tw/d/s/18RCOLWWVu0g030ejVfAj1FuItqdfmeU/qNiV4LIsdz6xRJJd0Uj9tom9NXRtarGw-PrKAvgujOw0",
  "https://space2.thb.gov.tw/d/s/18WqUzA66D7uWe8DGp9LpkNQkBbovX74/gmRmhBleoWTWGUY6QvoWrFKW7YKXpYx0-cbsgrk8EQA0",
  "https://space2.thb.gov.tw/d/s/18WqV0v64BdGmS7Xzd5ZREbF4ff7J0sL/sFnMTn9_OBH29Ify0dFm7cly_Nr1HPDz-FLzg8lQEQA0",
  "https://space2.thb.gov.tw/d/s/18RCO8LsZho7HoGZ4M1DmMMVbMnhK4di/DElLZdVFNCTfxFa5uxfVRdGn9Z-2FVqi-kbQgBDejOw0",
  "https://space2.thb.gov.tw/d/s/18RCOAPkroD3cj86oVvdHh6eAzfbDwru/t_HVnpaqDHFTtPAFGdL04-nhnwYk09ig-C7WgnUCjOw0",
  "https://space2.thb.gov.tw/d/s/18RCOCaRX28pQteNbFtxtHYUPbBi84xy/3oL6s21agbgdR5rV9HH7chZJwOSiTsD0-kLXAhEqjOw0",
  "https://space2.thb.gov.tw/d/s/18RCOEqNl69CLEiUJONpbCaxLmCl6P9W/EILxeP4ao1SJ6oBisHfPSQDDKtWGHyf9-2bUg6lGjOw0",
  "https://space2.thb.gov.tw/d/s/18RCOGIn022s96VEEEmpm41FTs0bSJqe/ebOEiu66XWZGZMXiOTEYNr8zqRutUXpt-gLZgqlyjOw0",
  "https://space2.thb.gov.tw/d/s/18RCOHWihKbDJm2hAaqdqCjJXj54t40x/U174b78Ed4R-7xaae5f6OSyNxdFBfn4O--LagTGajOw0",
];

const byId = new Map(questionBank.map((q) => [q.id, q]));

export function getQuestion(id: number) {
  return byId.get(id);
}

export function questionsInArch(id: ArchId) {
  return questionBank.filter((q) => q.arch === id);
}

/** Full search params for /practice, so call sites only spell out what differs. */
export function practiceSearch(partial: Partial<PracticeSearch> = {}): PracticeSearch {
  return { mode: "traps", n: 20, arch: "", topic: "", id: 0, seed: 0, ...partial };
}

export type TopicGroup = { arch: ArchId; name: string; count: number; hard: number };

export function topicGroups(): TopicGroup[] {
  const map = new Map<string, TopicGroup>();
  for (const q of questionBank) {
    let row = map.get(q.topic);
    if (!row) {
      row = { arch: q.arch, name: q.topic, count: 0, hard: 0 };
      map.set(q.topic, row);
    }
    row.count += 1;
    if (isHard(q)) row.hard += 1;
  }
  return [...map.values()];
}

/** "平交道、強制險、環保駕駛…" → short chip label without the parenthetical detail. */
export function topicLabel(topic: string) {
  return topic.replace(/（.*）$/, "");
}

export function numberCards() {
  return questionBank
    .map((q) => {
      const nums = competingNumbers(q);
      if (!nums) return null;
      return { q, keep: nums.keep, decoys: nums.decoys };
    })
    .filter((x): x is { q: Question; keep: string[]; decoys: string[] } => x !== null);
}

export function shuffle<T>(list: readonly T[], rand = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function selectQuestions(args: {
  mode: PracticeMode;
  arch?: string;
  topic?: string;
  id?: number;
  n: number;
  stats: Record<number, Stat>;
  bookmarks: Record<number, true>;
  bank?: Question[];
  rand?: () => number;
}): Question[] {
  const { mode, n, stats, bookmarks, bank = questionBank, rand = Math.random } = args;
  const mix = (list: Question[]) => shuffle(list, rand).slice(0, n);

  switch (mode) {
    case "one": {
      const q = bank.find((item) => item.id === args.id);
      return q ? [q] : [];
    }
    case "mistakes":
      return bank
        .filter((q) => needsReview(stats[q.id]))
        .sort((a, b) => (stats[b.id]?.wrong ?? 0) - (stats[a.id]?.wrong ?? 0))
        .slice(0, n);
    case "bookmarks":
      return bank.filter((q) => bookmarks[q.id]).slice(0, n);
    case "signs":
      return mix(bank.filter((q) => q.image || !q.stem));
    case "unseen":
      return mix(bank.filter((q) => !stats[q.id]?.seen));
    case "arch":
      return mix(bank.filter((q) => q.arch === (args.arch || "arch1")));
    case "topic":
      return mix(bank.filter((q) => q.topic === args.topic));
    case "traps": {
      // Hard questions you are currently getting wrong come first.
      const hard = bank.filter(isHard);
      const hot = hard.filter((q) => needsReview(stats[q.id]));
      const rest = hard.filter((q) => !needsReview(stats[q.id]));
      return [...shuffle(hot, rand), ...shuffle(rest, rand)].slice(0, n);
    }
    case "random":
      return mix(bank);
  }
}

export function pickExam(bank: Question[] = questionBank, rand = Math.random): Question[] {
  const textQuestions = ARCHES.flatMap((arch) =>
    shuffle(
      bank.filter((q) => q.arch === arch.id),
      rand,
    ).slice(0, arch.examQuestions),
  );
  return shuffle(textQuestions, rand);
}

/** Whitespace-insensitive, so "死亡的機率" matches "死亡 的機率" and vice versa. */
function squash(s: string) {
  return s.replace(/\s+/g, "").toLowerCase();
}

const searchIndex = questionBank.map((q) => ({
  q,
  blob: squash(`${q.stem} ${q.options.join(" ")} ${q.topic}`),
}));

export function searchQuestions(query: string, limit = 12): Question[] {
  const needle = squash(query);
  if (!needle) return [];
  if (/^\d+$/.test(needle)) {
    const hit = getQuestion(Number(needle));
    return hit ? [hit] : [];
  }
  const hits: Question[] = [];
  for (const { q, blob } of searchIndex) {
    if (blob.includes(needle)) hits.push(q);
    if (hits.length >= limit) break;
  }
  return hits;
}

export function hardSummary(stats: Record<number, Stat>) {
  let right = 0;
  let attempts = 0;
  for (const q of questionBank) {
    if (!isHard(q)) continue;
    const stat = stats[q.id];
    if (!stat) continue;
    right += stat.right;
    attempts += stat.right + stat.wrong;
  }
  return {
    rate: attempts ? Math.round((right / attempts) * 100) : 0,
    attempts,
  };
}
