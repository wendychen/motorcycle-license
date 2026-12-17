export type ArchId = "arch1" | "arch2" | "arch3";

export type Choice = 1 | 2 | 3;

export type Question = {
  id: number;
  answer: Choice;
  stem: string;
  options: [string, string, string];
  arch: ArchId;
  /** Sub-topic heading from the official bank, e.g. 貨物裝載. */
  topic: string;
  image?: string;
};

export type Stat = {
  seen: number;
  right: number;
  wrong: number;
  /** Consecutive correct answers, reset to 0 by a wrong answer. */
  streak: number;
};

export type ExamRec = {
  at: number;
  score: number;
  correct: number;
  total: number;
  seconds: number;
};

export type PracticeMode =
  "traps" | "mistakes" | "signs" | "unseen" | "bookmarks" | "arch" | "topic" | "random" | "one";

export type PracticeSearch = {
  mode: PracticeMode;
  arch: string;
  topic: string;
  n: number;
  id: number;
  seed: number;
};
