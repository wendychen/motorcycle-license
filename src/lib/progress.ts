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

export const useProgress = create<State>()(
  persist(
    (set) => ({
      stats: {},
      bookmarks: {},
      memos: {},
      exams: [],
      record: (id, ok) =>
        set((s) => {
          const prev = s.stats[id] ?? { seen: 0, right: 0, wrong: 0 };
          return {
            stats: {
              ...s.stats,
              [id]: {
                seen: prev.seen + 1,
                right: prev.right + (ok ? 1 : 0),
                wrong: prev.wrong + (ok ? 0 : 1),
              },
            },
          };
        }),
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
    { name: "motorcycle-license-1151-v1", skipHydration: true },
  ),
);

export function needsReview(stat: Stat | undefined) {
  if (!stat) return false;
  return stat.wrong > stat.right;
}
