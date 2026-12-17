import { describe, expect, it } from "vitest";
import { nextStat } from "@/lib/progress";
import { dueIds, isDue } from "@/lib/review";

const DAY = 86_400_000;
const t0 = Date.UTC(2027, 0, 1);

describe("review schedule", () => {
  it("brings a wrong answer back right away", () => {
    expect(isDue(nextStat(undefined, false, t0), t0)).toBe(true);
  });

  it("spaces correct answers out: 1, 3, 7 days…", () => {
    let s = nextStat(undefined, true, t0);
    expect(isDue(s, t0 + DAY - 1)).toBe(false);
    expect(isDue(s, t0 + DAY)).toBe(true);
    s = nextStat(s, true, t0 + DAY);
    expect(isDue(s, t0 + DAY + 3 * DAY - 1)).toBe(false);
    expect(isDue(s, t0 + 4 * DAY)).toBe(true);
  });

  it("lists due questions most overdue first, skipping never-practised ones", () => {
    const stats = {
      1: nextStat(undefined, true, t0), // due t0+1d
      2: nextStat(undefined, false, t0 + DAY), // due t0+1d (wrong, immediate)
      3: nextStat(undefined, true, t0 + 5 * DAY), // not due yet
    };
    expect(dueIds(stats, t0 + 2 * DAY)).toEqual([1, 2]);
  });
});
