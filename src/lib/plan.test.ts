import { describe, expect, it } from "vitest";
import { actualSeries, forecastRounds, fromDay, perDayFor, plannedSeries, toDay } from "@/lib/plan";

describe("study plan", () => {
  it("round-trips calendar dates without time-zone drift", () => {
    expect(fromDay(toDay("2027-03-01"))).toBe("2027-03-01");
    expect(toDay("2027-03-01") - toDay("2027-02-28")).toBe(1);
  });

  it("forecasts round finish dates at a daily pace, counting today", () => {
    const r = forecastRounds({
      answered: 0,
      answeredToday: 0,
      perDay: 80,
      bankSize: 800,
      today: "2027-01-01",
    });
    // 800 answers at 80/day = 10 days: Jan 1..Jan 10.
    expect(r.map((x) => x.finish)).toEqual(["2027-01-10", "2027-01-20", "2027-01-30"]);
    expect(r[0].daysLeft).toBe(9);
  });

  it("counts what you've already done, and marks finished rounds", () => {
    const r = forecastRounds({
      answered: 850,
      answeredToday: 50,
      perDay: 50,
      bankSize: 800,
      today: "2027-01-01",
    });
    expect(r[0]).toMatchObject({ done: true, daysLeft: 0 });
    // Round 2 needs 1600 - 800 (before today) = 800 more: 16 days incl. today.
    expect(r[1].finish).toBe("2027-01-16");
  });

  it("suggests the daily pace needed to hit a deadline", () => {
    expect(
      perDayFor({
        answered: 0,
        answeredToday: 0,
        target: 2400,
        today: "2027-01-01",
        deadline: "2027-01-30",
      }),
    ).toBe(80);
    expect(
      perDayFor({
        answered: 0,
        answeredToday: 0,
        target: 10,
        today: "2027-02-01",
        deadline: "2027-01-30",
      }),
    ).toBeNull();
  });

  it("builds cumulative actual and planned series", () => {
    const actual = actualSeries({ "2027-01-01": 10, "2027-01-03": 5, junk: 99 }, "2027-01-03");
    expect(actual.map((p) => p.value)).toEqual([10, 10, 15]);
    const planned = plannedSeries({
      answered: 15,
      answeredToday: 5,
      perDay: 20,
      today: "2027-01-03",
      endDay: toDay("2027-01-05"),
    });
    expect(planned.map((p) => p.value)).toEqual([30, 50, 70]);
  });
});
