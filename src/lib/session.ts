import type { Choice, Question } from "@/lib/types";

export type SessionMode = "practice" | "exam";

export type SessionState = {
  mode: SessionMode;
  ids: number[];
  index: number;
  picks: Record<number, Choice>;
  flags: Record<number, true>;
  phase: "run" | "confirm" | "result";
  startedAt: number;
  /** Set once when the session ends, so the elapsed time shown never changes afterwards. */
  finishedAt: number | null;
};

export type SessionAction =
  | { type: "choose"; choice: Choice }
  | { type: "goto"; index: number }
  | { type: "step"; delta: 1 | -1 }
  /** Exam auto-advance: move on only if the user is still on question `from`. */
  | { type: "advanceFrom"; from: number }
  | { type: "toggleFlag" }
  | { type: "submit"; now: number }
  | { type: "cancelSubmit" }
  | { type: "finish"; now: number };

export function initSession(mode: SessionMode, questions: Question[], now: number): SessionState {
  return {
    mode,
    ids: questions.map((q) => q.id),
    index: 0,
    picks: {},
    flags: {},
    phase: "run",
    startedAt: now,
    finishedAt: null,
  };
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  const id = state.ids[state.index];
  switch (action.type) {
    case "choose":
      if (state.phase !== "run") return state;
      // Practice reveals the answer immediately, so the first pick is final.
      if (state.mode === "practice" && state.picks[id] !== undefined) return state;
      return { ...state, picks: { ...state.picks, [id]: action.choice } };
    case "goto":
      return { ...state, index: Math.min(state.ids.length - 1, Math.max(0, action.index)) };
    case "step":
      return sessionReducer(state, { type: "goto", index: state.index + action.delta });
    case "advanceFrom":
      if (state.phase !== "run" || state.index !== action.from) return state;
      return sessionReducer(state, { type: "step", delta: 1 });
    case "toggleFlag": {
      const flags = { ...state.flags };
      if (flags[id]) delete flags[id];
      else flags[id] = true;
      return { ...state, flags };
    }
    case "submit":
      if (state.phase === "result") return state;
      return unanswered(state) > 0
        ? { ...state, phase: "confirm" }
        : sessionReducer(state, { type: "finish", now: action.now });
    case "cancelSubmit":
      return state.phase === "confirm" ? { ...state, phase: "run" } : state;
    case "finish":
      if (state.phase === "result") return state;
      return { ...state, phase: "result", finishedAt: action.now };
  }
}

export function unanswered(state: SessionState) {
  return state.ids.filter((id) => state.picks[id] === undefined).length;
}

export function elapsedSeconds(state: SessionState, now: number, limitSeconds?: number) {
  const end = state.finishedAt ?? now;
  const secs = Math.max(0, Math.round((end - state.startedAt) / 1000));
  return limitSeconds ? Math.min(limitSeconds, secs) : secs;
}

/** Exam time left, from the start timestamp so throttled background timers can't drift. */
export function secondsLeft(state: SessionState, now: number, limitSeconds: number) {
  return Math.max(0, limitSeconds - Math.floor((now - state.startedAt) / 1000));
}

export function score(questions: Question[], picks: Record<number, Choice>) {
  const correct = questions.filter((q) => picks[q.id] === q.answer).length;
  return {
    correct,
    total: questions.length,
    percent: questions.length ? Math.round((correct / questions.length) * 100) : 0,
  };
}
