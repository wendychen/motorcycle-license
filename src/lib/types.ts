export type ArchId = "arch1" | "arch2" | "arch3";

export type Question = {
  id: number;
  answer: 1 | 2 | 3;
  stem: string;
  options: [string, string, string];
  arch: ArchId;
  category: string;
  image?: string;
};

export type Stat = {
  seen: number;
  right: number;
  wrong: number;
};

export type ExamRec = {
  at: number;
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  seconds: number;
};

export type PracticeMode =
  | "traps"
  | "mistakes"
  | "signs"
  | "unseen"
  | "bookmarks"
  | "arch"
  | "category"
  | "random"
  | "one";
