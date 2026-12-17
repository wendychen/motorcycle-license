export type ArchId = "arch1" | "arch2" | "arch3";

export type Choice = 1 | 2 | 3;

export type TopicId =
  | "cargo"
  | "accidents"
  | "prohibited"
  | "inspection"
  | "general"
  | "intersections"
  | "large-vehicles"
  | "turning"
  | "on-the-road"
  | "lights";

export type Question = {
  id: number;
  answer: Choice;
  stem: string;
  options: [string, string, string];
  arch: ArchId;
  /** Sub-topic from the official bank's headings. */
  topic: TopicId;
  image?: string;
};

export type Stat = {
  seen: number;
  right: number;
  wrong: number;
  /** Consecutive correct answers, reset to 0 by a wrong answer. */
  streak: number;
  /** When it was last answered (ms since epoch); drives the review schedule. */
  last?: number;
};

export type ExamRec = {
  at: number;
  score: number;
  correct: number;
  total: number;
  seconds: number;
};

export type PracticeMode =
  | "traps"
  | "mistakes"
  | "signs"
  | "unseen"
  | "bookmarks"
  | "arch"
  | "topic"
  | "spot"
  | "scene"
  | "review"
  | "random"
  | "one";

export type PracticeSearch = {
  mode: PracticeMode;
  arch: string;
  topic: string;
  /** "scene/hotspot" for spot mode, or a scene id for scene mode. */
  place: string;
  n: number;
  id: number;
  seed: number;
};
