import englishQuestions from "@/data/questions.en.json";
import rawQuestions from "@/data/questions.json";
import { questionImages } from "@/data/question-images";
import type { Locale } from "@/i18n/locale";
import { competingNumbers, isHard } from "@/lib/explain";
import { needsReview } from "@/lib/progress";
import { dueIds } from "@/lib/review";
import type { ArchId, PracticeMode, PracticeSearch, Question, Stat, TopicId } from "@/lib/types";

/** Official sub-topic headings (as they appear in the Chinese PDF) → stable ids for URLs. */
export const TOPIC_IDS: Record<string, TopicId> = {
  貨物裝載: "cargo",
  事故預防及處理: "accidents",
  "禁止不當行為（酒駕、不使用手機、危險駕駛）": "prohibited",
  "行車檢查（設備、燈光）": "inspection",
  "平交道、強制險、環保駕駛、特殊天候、駕駛道德": "general",
  "路口安全（有號誌路口、無號誌路口、停讓行人）": "intersections",
  "注意大型車行駛及轉彎（內輪差、視野死角、不並行）": "large-vehicles",
  "轉彎（左右轉、迴轉）": "turning",
  "行駛中應注意事項（保持安全車距、注意前車狀況）": "on-the-road",
  "正確使用燈光（頭燈、霧燈、方向燈）": "lights",
};

type RawQuestion = Omit<Question, "image" | "topic" | "answer"> & { answer: number; topic: string };

const questionBank: Question[] = (rawQuestions as RawQuestion[]).map((question) => {
  const topic = TOPIC_IDS[question.topic];
  if (!topic) throw new Error(`Unknown topic "${question.topic}" on question ${question.id}`);
  return {
    ...question,
    answer: question.answer as Question["answer"],
    topic,
    image: questionImages[question.id],
  };
});

type QuestionText = Pick<Question, "stem" | "options">;

/** Official English edition, same ids and answers as the Chinese bank (checked on import). */
const englishText = new Map(
  (englishQuestions as unknown as (QuestionText & { id: number })[]).map((q) => [
    q.id,
    { stem: q.stem, options: q.options },
  ]),
);

/** Stem and options in the given language; Chinese is the canonical source. */
export function questionText(q: Question, locale: Locale): QuestionText {
  return (locale === "en" && englishText.get(q.id)) || q;
}

export const BANK_SOURCE_URL =
  "https://ws.thb.gov.tw/Download.ashx?u=LzAwMS9VcGxvYWQvNDM2L3JlbGZpbGUvMTI4MjMvMjg5NzYwLzY0YjU0ODk2LWZlMDctNDZiNS1iNzVkLWY5ZmIxZGUwMTM1Zi5wZGY%3d&n=5qmf6LuK6aeV54Wn562G6Kmm6aGM5bqrKOWFqOmDqDgwNOmhjCktMTE1MDIxOC5wZGY%3d&icon=..pdf";
/** Official English edition of the same bank, from the Highway Bureau's English site. */
export const BANK_SOURCE_URL_EN =
  "https://ws.thb.gov.tw/001/Upload/437/relfile/12831/289761/1d1be252-05ae-42cb-889d-0f921109bbea.pdf";

export function bankPdfUrl(locale: Locale) {
  return locale === "en" ? BANK_SOURCE_URL_EN : BANK_SOURCE_URL;
}

export const MOTC_RULES_URL = "https://motclaw.motc.gov.tw/";
export const TEXT_BANK_TOTAL = questionBank.length;
export const OFFICIAL_EXAM_URL = "https://www.mvdis.gov.tw/";
export const EXAM_SECONDS = 30 * 60;

export const ARCHES: {
  id: ArchId;
  examShare: number;
  examQuestions: number;
  from: number;
  to: number;
}[] = [
  { id: "arch1", examShare: 24, examQuestions: 12, from: 1, to: 480 },
  { id: "arch2", examShare: 24, examQuestions: 12, from: 481, to: 572 },
  { id: "arch3", examShare: 22, examQuestions: 11, from: 573, to: 808 },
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
  return { mode: "traps", n: 20, arch: "", topic: "", place: "", id: 0, seed: 0, ...partial };
}

export type TopicGroup = { arch: ArchId; id: TopicId; count: number; hard: number };

export function topicGroups(): TopicGroup[] {
  const map = new Map<TopicId, TopicGroup>();
  for (const q of questionBank) {
    let row = map.get(q.topic);
    if (!row) {
      row = { arch: q.arch, id: q.topic, count: 0, hard: 0 };
      map.set(q.topic, row);
    }
    row.count += 1;
    if (isHard(q)) row.hard += 1;
  }
  return [...map.values()];
}

export function isTopicId(value: string): value is TopicId {
  return Object.values(TOPIC_IDS).includes(value as TopicId);
}

export type NumberCard = { q: Question; text: QuestionText; keep: string[]; decoys: string[] };

/**
 * Questions whose options differ mainly by a number. Numbers are read from the displayed
 * language, since translations sometimes write them differently (1 公尺半 → 1.5 meters).
 */
export function numberCards(locale: Locale): NumberCard[] {
  return questionBank.flatMap((q) => {
    const text = questionText(q, locale);
    const nums = competingNumbers({ ...q, ...text });
    return nums ? [{ q, text, keep: nums.keep, decoys: nums.decoys }] : [];
  });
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
  /** Question ids for spot/scene modes, resolved by the caller from the scene tags. */
  ids?: number[];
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
    case "spot":
    case "scene": {
      // Practise every question for the place, so ignore n.
      const wanted = new Set(args.ids ?? []);
      return shuffle(
        bank.filter((q) => wanted.has(q.id)),
        rand,
      );
    }
    case "review": {
      // Spaced review: due questions, most overdue first.
      const due = dueIds(stats);
      const byId = new Map(bank.map((q) => [q.id, q]));
      return due.flatMap((id) => byId.get(id) ?? []).slice(0, n);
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

const searchIndexes = new Map<Locale, { q: Question; blob: string }[]>();

function searchIndex(locale: Locale) {
  let index = searchIndexes.get(locale);
  if (!index) {
    index = questionBank.map((q) => {
      const text = questionText(q, locale);
      return { q, blob: squash(`${text.stem} ${text.options.join(" ")}`) };
    });
    searchIndexes.set(locale, index);
  }
  return index;
}

export function searchQuestions(query: string, locale: Locale, limit = 12): Question[] {
  const needle = squash(query);
  if (!needle) return [];
  if (/^\d+$/.test(needle)) {
    const hit = getQuestion(Number(needle));
    return hit ? [hit] : [];
  }
  const hits: Question[] = [];
  for (const { q, blob } of searchIndex(locale)) {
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
