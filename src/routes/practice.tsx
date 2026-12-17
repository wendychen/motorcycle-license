import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { useLocale, useT } from "@/i18n";
import { isTopicId, practiceSearch, selectQuestions, TEXT_BANK_TOTAL } from "@/lib/bank";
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
  "review",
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
  const navigate = useNavigate();
  const router = useRouter();

  // Back to wherever the practice was started from (scene map, overlay, search…).
  const goBack = () =>
    window.history.length > 1 ? router.history.back() : navigate({ to: "/scenes" });

  // Single question: previous/next walk the list it was picked from (a scene spot), or the bank.
  const single = search.mode === "one";
  const ring = !single
    ? null
    : isHotspotId(search.place)
      ? idsForHotspot(search.place)
      : isSceneId(search.place)
        ? idsForScene(search.place)
        : null;
  const pos = ring ? ring.indexOf(search.id) : -1;
  const prevId = ring && pos >= 0 ? ring[pos - 1] : search.id > 1 ? search.id - 1 : undefined;
  const nextId =
    ring && pos >= 0 ? ring[pos + 1] : search.id < TEXT_BANK_TOTAL ? search.id + 1 : undefined;
  // Replace history so "Back" still returns to where the practice started.
  const goTo = (id: number) =>
    navigate({
      to: "/practice",
      search: practiceSearch({ mode: "one", n: 1, id, place: search.place }),
      replace: true,
    });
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
          {search.mode === "mistakes" ||
          search.mode === "bookmarks" ||
          search.mode === "unseen" ||
          search.mode === "review"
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
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg pr-3 text-sm text-muted hover:text-ink"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {t.practice.back}
        </button>
        {single && (
          <nav aria-label={t.practice.itemNav} className="flex items-center gap-1">
            <button
              type="button"
              disabled={prevId === undefined}
              onClick={() => prevId !== undefined && goTo(prevId)}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm ring-1 ring-line hover:bg-paper disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              {prevId !== undefined ? t.practice.itemShort(prevId) : t.practice.prevItem}
            </button>
            {ring && pos >= 0 && (
              <span className="px-2 text-xs tabular-nums text-muted">
                {pos + 1} / {ring.length}
              </span>
            )}
            <button
              type="button"
              disabled={nextId === undefined}
              onClick={() => nextId !== undefined && goTo(nextId)}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm ring-1 ring-line hover:bg-paper disabled:opacity-40"
            >
              {nextId !== undefined ? t.practice.itemShort(nextId) : t.practice.nextItem}
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
      <Session
        key={list.map((q) => q.id).join("-")}
        questions={list}
        mode="practice"
        title={title}
        subtitle={subtitle}
        onNext={single && nextId !== undefined ? () => goTo(nextId) : undefined}
        onPrev={single && prevId !== undefined ? () => goTo(prevId) : undefined}
      />
    </div>
  );
}
