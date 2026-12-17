import { describe, expect, it } from "vitest";
import { buildExport, ImportError, parseImport, type ProgressData } from "@/lib/progress-file";

const sample: ProgressData = {
  stats: { 5: { seen: 2, right: 1, wrong: 1, streak: 1 } },
  bookmarks: { 7: true },
  memos: { 5: "remember the 30 m rule" },
  exams: [{ at: 1, score: 80, correct: 28, total: 35, seconds: 600 }],
  daily: { "2027-01-02": 12 },
  plan: {
    classStart: "2027-01-04",
    classEnd: "",
    writtenExam: "2027-03-05",
    skillExam: "",
    perDay: 30,
  },
};

describe("progress file", () => {
  it("round-trips an export", () => {
    expect(parseImport(JSON.stringify(buildExport(sample)))).toEqual(sample);
  });

  it("rejects files that aren't progress exports", () => {
    expect(() => parseImport("not json")).toThrow(ImportError);
    expect(() => parseImport(JSON.stringify({ app: "other", data: {} }))).toThrow(ImportError);
    expect(() =>
      parseImport(JSON.stringify({ app: "motorcycle-license", version: 99, data: {} })),
    ).toThrow(ImportError);
  });

  it("rejects malformed stats instead of loading them half-way", () => {
    const bad = buildExport({
      ...sample,
      stats: { 5: { seen: -1, right: 0, wrong: 0, streak: 0 } },
    });
    expect(() => parseImport(JSON.stringify(bad))).toThrow(/question 5/);
  });

  it("drops junk in optional fields and clamps the daily pace", () => {
    const file = buildExport(sample) as unknown as { data: Record<string, unknown> };
    file.data.bookmarks = { 7: true, x: true, 9: "yes" };
    file.data.plan = { perDay: 500, writtenExam: "soon" };
    const out = parseImport(JSON.stringify(file));
    expect(out.bookmarks).toEqual({ 7: true });
    expect(out.plan.perDay).toBe(30);
    expect(out.plan.writtenExam).toBe("");
  });
});
