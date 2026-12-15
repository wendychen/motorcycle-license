import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { ARCHES, selectQuestions } from "@/lib/bank";
import { useProgress } from "@/lib/progress";
import type { PracticeMode, Question } from "@/lib/types";

const MODES: PracticeMode[] = [
  "traps",
  "mistakes",
  "signs",
  "unseen",
  "bookmarks",
  "arch",
  "category",
  "random",
  "one",
];

type Search = {
  mode: PracticeMode;
  arch: string;
  cat: string;
  n: number;
  id: number;
  seed: number;
};

export const Route = createFileRoute("/practice")({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const mode = MODES.includes(raw.mode as PracticeMode) ? (raw.mode as PracticeMode) : "traps";
    const nRaw = Number(raw.n);
    return {
      mode,
      arch: typeof raw.arch === "string" ? raw.arch : "",
      cat: typeof raw.cat === "string" ? raw.cat : "",
      n: Number.isFinite(nRaw) ? Math.min(40, Math.max(1, nRaw)) : 20,
      id: Number(raw.id) || 0,
      seed: Number(raw.seed) || 0,
    };
  },
  component: PracticePage,
});

const TITLES: Record<PracticeMode, string> = {
  traps: "易錯專練",
  mistakes: "錯題本",
  signs: "圖示題（請對照官方 PDF）",
  unseen: "還沒做過",
  bookmarks: "收藏",
  arch: "架構練習",
  category: "分類練習",
  random: "隨機練習",
  one: "單題",
};

function PracticePage() {
  const search = Route.useSearch();
  const [list, setList] = useState<Question[] | null>(null);

  useEffect(() => {
    const { stats, bookmarks } = useProgress.getState();
    setList(
      selectQuestions({
        mode: search.mode,
        arch: search.arch,
        cat: search.cat,
        id: search.id,
        n: search.n,
        stats,
        bookmarks,
      }),
    );
  }, [search.mode, search.arch, search.cat, search.n, search.id, search.seed]);

  const arch = ARCHES.find((a) => a.id === search.arch);
  const subtitle =
    search.mode === "arch"
      ? (arch?.title ?? "架構")
      : search.mode === "category"
        ? search.cat || "分類"
        : search.mode === "one"
          ? `題號 ${search.id}`
          : `${search.n} 題，答完立刻看解釋`;

  if (!list) {
    return <p className="text-sm text-muted">正在抽題。</p>;
  }

  if (!list.length) {
    return (
      <div className="rounded-xl bg-surface p-5 ring-1 ring-line">
        <h1 className="text-lg font-semibold">{TITLES[search.mode]}是空的</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {search.mode === "mistakes"
            ? "目前沒有「錯比對多」的題。答錯之後會出現在這裡，訂正一次就移出。"
            : search.mode === "bookmarks"
              ? "作答時按書籤，收藏的題會集中在這裡。"
              : search.mode === "unseen"
                ? "這台裝置上的題都做過了。可以回頭刷易錯，或開始文字題練習。"
                : "這個範圍沒有題目。"}
        </p>
        <Link
          to="/practice"
          search={{ mode: "traps", n: 15, arch: "", cat: "", id: 0, seed: Date.now() }}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline"
        >
          去易錯專練
        </Link>
      </div>
    );
  }

  return (
    <Session
      key={list.map((q) => q.id).join("-")}
      questions={list}
      mode="practice"
      title={TITLES[search.mode]}
      subtitle={subtitle}
    />
  );
}
