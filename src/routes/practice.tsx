import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { useLocale, useT } from "@/i18n";
import { isTopicId, practiceSearch, selectQuestions } from "@/lib/bank";
import { useProgress, useProgressHydrated } from "@/lib/progress";
import { idsForHotspot, idsForScene, isHotspotId, isSceneId, placeName } from "@/lib/scenes";
import type { ArchId, PracticeMode, PracticeSearch, Question } from "@/lib/types";

const MODES: PracticeMode[] = [
  "traps",
  "mistakes",
  "signs",
  "unseen",
  "bookmarks",
  "arch",
  "topic",
  "spot",
  "scene",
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
      topic: typeof raw.topic === "string" && isTopicId(raw.topic) ? raw.topic : "",
      place:
        typeof raw.place === "string" && (isHotspotId(raw.place) || isSceneId(raw.place))
          ? raw.place
          : "",
      n: Number.isFinite(nRaw) ? Math.min(40, Math.max(1, Math.round(nRaw))) : 20,
      id: Number(raw.id) || 0,
      seed: Number(raw.seed) || 0,
    };
  },
  component: PracticePage,
});

function PracticePage() {
  const t = useT();
  const locale = useLocale();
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
        ids:
          search.mode === "spot" && isHotspotId(search.place)
            ? idsForHotspot(search.place)
            : search.mode === "scene" && isSceneId(search.place)
              ? idsForScene(search.place)
              : undefined,
        id: search.id,
        n: search.n,
        stats,
        bookmarks,
      }),
    );
  }, [
    hydrated,
    search.mode,
    search.arch,
    search.topic,
    search.place,
    search.n,
    search.id,
    search.seed,
  ]);

  const title = t.practice.titles[search.mode];
  const subtitle =
    search.mode === "arch"
      ? (t.arches[search.arch as ArchId]?.title ?? t.practice.archFallback)
      : search.mode === "topic"
        ? isTopicId(search.topic)
          ? t.topics[search.topic].short
          : t.practice.topicFallback
        : search.mode === "spot" || search.mode === "scene"
          ? (placeName(search.place, locale) ?? t.practice.topicFallback)
          : search.mode === "one"
            ? t.result.questionNo(search.id)
            : t.practice.count(search.n);

  if (!list) {
    return <p className="text-sm text-muted">{t.practice.loading}</p>;
  }

  if (!list.length) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl bg-surface p-5 ring-1 ring-line">
        <h1 className="text-lg font-semibold">{t.practice.emptyTitle(title)}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {search.mode === "mistakes" || search.mode === "bookmarks" || search.mode === "unseen"
            ? t.practice.empty[search.mode]
            : t.practice.empty.other}
        </p>
        <Link
          to="/practice"
          search={practiceSearch({ n: 15 })}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline"
        >
          {t.practice.goTraps}
        </Link>
      </div>
    );
  }

  return (
    <Session
      key={list.map((q) => q.id).join("-")}
      questions={list}
      mode="practice"
      title={title}
      subtitle={subtitle}
    />
  );
}
