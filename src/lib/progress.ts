import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ExamRec, Stat } from "@/lib/types";

type State = {
  stats: Record<number, Stat>;
  bookmarks: Record<number, true>;
  memos: Record<number, string>;
  exams: ExamRec[];
  record: (id: number, ok: boolean) => void;
  toggleBookmark: (id: number) => void;
  setMemo: (id: number, memo: string) => void;
  addExam: (exam: ExamRec) => void;
  reset: () => void;
};

export function nextStat(prev: Stat | undefined, ok: boolean): Stat {
  const s = prev ?? { seen: 0, right: 0, wrong: 0, streak: 0 };
  return {
    seen: s.seen + 1,
    right: s.right + (ok ? 1 : 0),
    wrong: s.wrong + (ok ? 0 : 1),
    streak: ok ? s.streak + 1 : 0,
  };
}

/** A question is in the mistakes book while its most recent answer was wrong. */
export function needsReview(stat: Stat | undefined) {
  return !!stat && stat.wrong > 0 && stat.streak === 0;
}

export const useProgress = create<State>()(
  persist(
    (set) => ({
      stats: {},
      bookmarks: {},
      memos: {},
      exams: [],
      record: (id, ok) => set((s) => ({ stats: { ...s.stats, [id]: nextStat(s.stats[id], ok) } })),
      toggleBookmark: (id) =>
        set((s) => {
          const bookmarks = { ...s.bookmarks };
          if (bookmarks[id]) delete bookmarks[id];
          else bookmarks[id] = true;
          return { bookmarks };
        }),
      setMemo: (id, memo) =>
        set((s) => {
          const memos = { ...s.memos };
          if (memo.length === 0) delete memos[id];
          else memos[id] = memo;
          return { memos };
        }),
      addExam: (exam) => set((s) => ({ exams: [exam, ...s.exams].slice(0, 12) })),
      reset: () => set({ stats: {}, bookmarks: {}, memos: {}, exams: [] }),
    }),
    {
      name: "motorcycle-license-1151-v1",
      version: 1,
      // Progress lives in localStorage, so the server renders an empty store and the
      // client loads it after hydration (see useProgressHydrated).
      skipHydration: true,
      migrate: (persisted, version) => {
        const state = persisted as Pick<State, "stats" | "bookmarks" | "memos" | "exams">;
        if (version < 1 && state?.stats) {
          // v0 had no streak. Treat "more wrong than right" as "last answer wrong".
          for (const stat of Object.values(state.stats)) {
            stat.streak = stat.wrong > stat.right ? 0 : 1;
          }
        }
        return state as State;
      },
    },
  ),
);

function subscribeHydration(onChange: () => void) {
  return useProgress.persist.onFinishHydration(onChange);
}

/** False during SSR and until saved progress has been loaded from this device. */
export function useProgressHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    () => useProgress.persist.hasHydrated(),
    () => false,
  );
}

export function loadProgress() {
  if (!useProgress.persist.hasHydrated()) void useProgress.persist.rehydrate();
}
