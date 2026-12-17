import { createFileRoute, Link } from "@tanstack/react-router";
import { SceneIcon } from "@/components/scene-icon";
import { useLocale, useT } from "@/i18n";
import { practiceSearch, TEXT_BANK_TOTAL } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { needsReview, useProgress } from "@/lib/progress";
import { idsForHotspot, idsForScene, SCENES, tagFor, type HotspotId } from "@/lib/scenes";
import type { Stat } from "@/lib/types";

export const Route = createFileRoute("/scenes")({
  component: ScenesPage,
});

/**
 * How often a question has been practised, as one hue from light to dark (sequential).
 * The two darkest steps carry white text to keep contrast.
 */
const BUCKETS = [
  { min: 0, label: "0", chip: "bg-paper text-ink", bar: "#e3e8e5" },
  { min: 1, label: "1", chip: "bg-[#cfe9da] text-ink", bar: "#cfe9da" },
  { min: 2, label: "2", chip: "bg-[#8fcfad] text-ink", bar: "#8fcfad" },
  { min: 3, label: "3–4", chip: "bg-[#237a51] text-white", bar: "#237a51" },
  { min: 5, label: "5+", chip: "bg-[#0b4f31] text-white", bar: "#0b4f31" },
] as const;

function bucketOf(seen: number) {
  let i = 0;
  BUCKETS.forEach((b, j) => {
    if (seen >= b.min) i = j;
  });
  return i;
}

function ScenesPage() {
  const t = useT();
  const locale = useLocale();
  const stats = useProgress((s) => s.stats);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">{t.scenes.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          {t.scenes.intro(TEXT_BANK_TOTAL, SCENES.length)}
        </p>
        <Legend />
      </header>
      <ol className="grid items-start gap-3 lg:grid-cols-2">
        {SCENES.map((scene) => {
          const sceneIds = idsForScene(scene.id);
          return (
            <li
              key={scene.id}
              id={scene.id}
              className="scroll-mt-20 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-good-soft text-primary">
                    <SceneIcon scene={scene.id} className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-semibold">{scene.name[locale]}</h2>
                    <p className="text-sm text-muted">{scene.summary[locale]}</p>
                  </div>
                </div>
                <Link
                  to="/practice"
                  search={practiceSearch({ mode: "scene", place: scene.id })}
                  className="inline-flex min-h-11 items-center rounded-lg bg-primary px-3 text-sm font-medium text-surface no-underline"
                >
                  {t.scenes.practiceScene(sceneIds.length)}
                </Link>
              </div>

              <CoverageBar ids={sceneIds} stats={stats} />

              <ul className="mt-3 grid gap-px overflow-hidden rounded-lg bg-line ring-1 ring-line">
                {scene.hotspots.map((hotspot) => {
                  const place = `${scene.id}/${hotspot.id}` as HotspotId;
                  const ids = idsForHotspot(place);
                  if (!ids.length) return null;
                  return (
                    <li key={hotspot.id} className="bg-surface px-3 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-medium">{hotspot.name[locale]}</h3>
                        <Link
                          to="/practice"
                          search={practiceSearch({ mode: "spot", place })}
                          className="inline-flex min-h-10 shrink-0 items-center rounded-lg bg-good-soft px-3 text-xs font-medium text-primary no-underline"
                        >
                          {t.scenes.practiceSpot(ids.length)}
                        </Link>
                      </div>
                      <p className="mt-2 flex flex-wrap gap-1">
                        {ids.map((id) => (
                          <QuestionChip
                            key={id}
                            id={id}
                            place={place}
                            stat={stats[id]}
                            primary={tagFor(id)?.hotspot === place}
                          />
                        ))}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function QuestionChip({
  id,
  place,
  stat,
  primary,
}: {
  id: number;
  place: string;
  stat?: Stat;
  primary: boolean;
}) {
  const t = useT();
  const seen = stat?.seen ?? 0;
  const label = t.scenes.chipLabel(id, seen, stat?.right ?? 0, needsReview(stat));
  return (
    <Link
      to="/practice"
      search={practiceSearch({ mode: "one", n: 1, id, place })}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-grid min-h-8 min-w-9 place-items-center rounded-md px-1.5 text-xs tabular-nums no-underline transition hover:ring-2 hover:ring-primary",
        BUCKETS[bucketOf(seen)].chip,
        // Questions that mainly belong to another scene get a dashed outline.
        !primary && "outline-1 outline-offset-[-1px] outline-faint outline-dashed",
      )}
    >
      {id}
      {needsReview(stat) && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-bad ring-2 ring-surface"
        />
      )}
    </Link>
  );
}

/** Stacked bar: how many of the scene's questions sit in each practice-count bucket. */
function CoverageBar({ ids, stats }: { ids: number[]; stats: Record<number, Stat> }) {
  const t = useT();
  const counts = BUCKETS.map(() => 0);
  for (const id of ids) counts[bucketOf(stats[id]?.seen ?? 0)] += 1;
  const practised = ids.length - counts[0];
  return (
    <div className="mt-3">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium">{t.scenes.coverage(practised, ids.length)}</span>
        <span className="tabular-nums text-muted">
          {Math.round((practised / ids.length) * 100)}%
        </span>
      </div>
      <div
        className="mt-1.5 flex h-2.5 gap-0.5 overflow-hidden rounded-full"
        role="img"
        aria-label={t.scenes.coverageAria(
          counts.map((c, i) => `${BUCKETS[i].label}: ${c}`).join(", "),
        )}
      >
        {counts.map((c, i) =>
          c ? (
            <span
              key={BUCKETS[i].label}
              title={`${t.scenes.timesLabel(BUCKETS[i].label)} · ${c}`}
              style={{ flexGrow: c, background: BUCKETS[i].bar }}
              className="h-full first:rounded-l-full last:rounded-r-full"
            />
          ) : null,
        )}
      </div>
    </div>
  );
}

function Legend() {
  const t = useT();
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <span className="font-medium text-ink">{t.scenes.legendTitle}</span>
        {BUCKETS.map((b) => (
          <span
            key={b.label}
            className={cn(
              "inline-grid min-w-7 place-items-center rounded px-1 py-0.5 tabular-nums",
              b.chip,
            )}
          >
            {b.label}
          </span>
        ))}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-bad" aria-hidden="true" />
        {t.scenes.legendWrong}
      </span>
      <span className="flex items-center gap-1.5">
        <span
          className="inline-block h-4 w-6 rounded outline-1 outline-faint outline-dashed"
          aria-hidden="true"
        />
        {t.scenes.alsoNote}
      </span>
    </div>
  );
}
