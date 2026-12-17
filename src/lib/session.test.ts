import { describe, expect, it } from "vitest";
import {
  elapsedSeconds,
  initSession,
  secondsLeft,
  sessionReducer,
  type SessionState,
} from "@/lib/session";
import type { Question } from "@/lib/types";

const q = (id: number): Question => ({
  id,
  answer: 1,
  stem: `q${id}`,
  options: ["a", "b", "c"],
  arch: "arch1",
  topic: "cargo",
});
const qs = [q(1), q(2), q(3)];

function run(state: SessionState, ...actions: Parameters<typeof sessionReducer>[1][]) {
  return actions.reduce(sessionReducer, state);
}

describe("sessionReducer", () => {
  it("locks the first pick in practice mode", () => {
    const s = run(
      initSession("practice", qs, 0),
      { type: "choose", choice: 2 },
      { type: "choose", choice: 1 },
    );
    expect(s.picks[1]).toBe(2);
  });

  it("lets exam answers change until submitted", () => {
    const s = run(
      initSession("exam", qs, 0),
      { type: "choose", choice: 2 },
      { type: "choose", choice: 3 },
    );
    expect(s.picks[1]).toBe(3);
  });

  it("asks for confirmation when questions are blank, then finishes", () => {
    const start = initSession("exam", qs, 0);
    const confirm = run(start, { type: "submit", now: 1000 });
    expect(confirm.phase).toBe("confirm");
    expect(run(confirm, { type: "cancelSubmit" }).phase).toBe("run");
    const done = run(confirm, { type: "finish", now: 5000 });
    expect(done.phase).toBe("result");
    expect(done.finishedAt).toBe(5000);
  });

  it("ignores picks once the session is over", () => {
    const done = run(
      initSession("exam", qs, 0),
      { type: "finish", now: 1 },
      { type: "choose", choice: 1 },
    );
    expect(done.picks).toEqual({});
  });

  it("finishes immediately when everything is answered", () => {
    const s = run(
      initSession("exam", qs, 0),
      { type: "choose", choice: 1 },
      { type: "step", delta: 1 },
      { type: "choose", choice: 1 },
      { type: "step", delta: 1 },
      { type: "choose", choice: 1 },
      { type: "submit", now: 10 },
    );
    expect(s.phase).toBe("result");
  });

  it("auto-advances only from the question that was answered", () => {
    const s = initSession("exam", qs, 0);
    expect(run(s, { type: "advanceFrom", from: 0 }).index).toBe(1);
    // User already jumped to question 3 before the timer fired: stay there.
    expect(run(s, { type: "goto", index: 2 }, { type: "advanceFrom", from: 0 }).index).toBe(2);
    // Never past the last question.
    expect(run(s, { type: "goto", index: 2 }, { type: "advanceFrom", from: 2 }).index).toBe(2);
  });

  it("clamps navigation to the question range", () => {
    const s = run(
      initSession("practice", qs, 0),
      { type: "step", delta: -1 },
      { type: "goto", index: 99 },
    );
    expect(s.index).toBe(2);
  });
});

describe("timing", () => {
  it("freezes elapsed time at finish", () => {
    const done = run(initSession("practice", qs, 0), { type: "finish", now: 61_000 });
    expect(elapsedSeconds(done, 999_999)).toBe(61);
  });

  it("computes exam time left from the start time, not ticks", () => {
    const s = initSession("exam", qs, 0);
    expect(secondsLeft(s, 0, 1800)).toBe(1800);
    expect(secondsLeft(s, 600_500, 1800)).toBe(1200);
    expect(secondsLeft(s, 9_999_999, 1800)).toBe(0);
  });
});
