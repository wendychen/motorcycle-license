import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { ARCHES, practiceSearch, selectQuestions, topicLabel } from "@/lib/bank";
import { useProgress, useProgressHydrated } from "@/lib/progress";
import type { PracticeMode, PracticeSearch, Question } from "@/lib/types";

const MODES: PracticeMode[] = [
  "traps",
  "mistakes",
  "signs",
  "unseen",
  "bookmarks",
  "arch",
  "topic",
  "random",
  "one",
];

export const Route = createFileRoute("/practice")({
  validateSearch: (raw: Record<string, unknown>): PracticeSearch => {
    const mode = MODES.includes(raw.mode as PracticeMode) ? (raw.mode as PracticeMode) : "traps";
    const nRaw = Number(raw.n);
    return {
      mode,
      arch: typeof raw.arch === "string" ? raw.arch : "",
      topic: typeof raw.topic === "string" ? raw.topic : "",
      n: Number.isFinite(nRaw) ? Math.min(40, Math.max(1, Math.round(nRaw))) : 20,
      id: Number(raw.id) || 0,
      seed: Number(raw.seed) || 0,
    };
  },
  component: PracticePage,
});

const TITLES: Record<PracticeMode, string> = {
  traps: "易錯專練",
  mistakes: "錯題本",
  signs: "圖示題練習（題目附圖）",
  unseen: "還沒做過",
  bookmarks: "收藏",
  arch: "架構練習",
  topic: "主題練習",
  random: "隨機練習",
  one: "單題",
};

function PracticePage() {
  const search = Route.useSearch();
  const hydrated = useProgressHydrated();
  const [list, setList] = useState<Question[] | null>(null);

  // Wait for saved progress: mistakes, bookmarks and unseen all depend on it.
  useEffect(() => {
    if (!hydrated) return;
    const { stats, bookmarks } = useProgress.getState();
    setList(
      selectQuestions({
        mode: search.mode,
        arch: search.arch,
        topic: search.topic,
        id: search.id,
        n: search.n,
        stats,
        bookmarks,
      }),
    );
  }, [hydrated, search.mode, search.arch, search.topic, search.n, search.id, search.seed]);

  const arch = ARCHES.find((a) => a.id === search.arch);
  const subtitle =
    search.mode === "arch"
      ? (arch?.title ?? "架構")
      : search.mode === "topic"
        ? topicLabel(search.topic) || "主題"
        : search.mode === "one"
          ? `題號 ${search.id}`
          : `${search.n} 題，答完核對正確答案`;

  if (!list) {
    return <p className="text-sm text-muted">正在抽題。</p>;
  }

  if (!list.length) {
    return (
      <div className="rounded-xl bg-surface p-5 ring-1 ring-line">
        <h1 className="text-lg font-semibold">{TITLES[search.mode]}是空的</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {search.mode === "mistakes"
            ? "目前沒有待訂正的題。答錯的題會出現在這裡，答對一次就移出。"
            : search.mode === "bookmarks"
              ? "作答時按書籤，收藏的題會集中在這裡。"
              : search.mode === "unseen"
                ? "這台裝置上的題都做過了。可以回頭刷易錯，或開始文字題練習。"
                : "這個範圍沒有題目。"}
        </p>
        <Link
          to="/practice"
          search={practiceSearch({ n: 15 })}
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
