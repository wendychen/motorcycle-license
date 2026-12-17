import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "@/lib/plan";
import type { ProgressData } from "@/lib/progress-file";
import { mergeProgress } from "@/lib/progress-merge";

const empty: ProgressData = {
  stats: {},
  bookmarks: {},
  memos: {},
  exams: [],
  daily: {},
  plan: DEFAULT_PLAN,
};

describe("mergeProgress", () => {
  it("keeps the copy with more practice for each question", () => {
    const local = {
      ...empty,
      stats: {
        1: { seen: 3, right: 2, wrong: 1, streak: 1 },
        2: { seen: 1, right: 1, wrong: 0, streak: 1 },
      },
    };
    const remote = {
      ...empty,
      stats: {
        1: { seen: 5, right: 3, wrong: 2, streak: 0 },
        3: { seen: 2, right: 0, wrong: 2, streak: 0 },
      },
    };
    const out = mergeProgress(local, remote);
    expect(out.stats[1].seen).toBe(5);
    expect(Object.keys(out.stats).sort()).toEqual(["1", "2", "3"]);
  });

  it("combines bookmarks, memos, daily counts and exams without duplicates", () => {
    const exam = { at: 10, score: 80, correct: 28, total: 35, seconds: 600 };
    const local = {
      ...empty,
      bookmarks: { 1: true as const },
      memos: { 1: "local" },
      daily: { "2027-01-01": 5 },
      exams: [exam],
    };
    const remote = {
      ...empty,
      bookmarks: { 2: true as const },
      memos: { 1: "remote", 2: "only remote" },
      daily: { "2027-01-01": 8, "2027-01-02": 3 },
      exams: [exam, { ...exam, at: 20 }],
    };
    const out = mergeProgress(local, remote);
    expect(out.bookmarks).toEqual({ 1: true, 2: true });
    expect(out.memos).toEqual({ 1: "local", 2: "only remote" });
    expect(out.daily).toEqual({ "2027-01-01": 8, "2027-01-02": 3 });
    expect(out.exams.map((e) => e.at)).toEqual([20, 10]);
  });

  it("keeps this device's study plan unless it's empty", () => {
    const plan = { ...DEFAULT_PLAN, writtenExam: "2027-03-05" };
    expect(mergeProgress({ ...empty }, { ...empty, plan }).plan.writtenExam).toBe("2027-03-05");
    expect(mergeProgress({ ...empty, plan }, { ...empty }).plan.writtenExam).toBe("2027-03-05");
  });
});
