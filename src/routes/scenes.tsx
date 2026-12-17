import { createFileRoute, Link } from "@tanstack/react-router";
import { SceneIcon } from "@/components/scene-icon";
import { useLocale, useT } from "@/i18n";
import { practiceSearch, TEXT_BANK_TOTAL } from "@/lib/bank";
import { idsForHotspot, idsForScene, SCENES, tagFor, type HotspotId } from "@/lib/scenes";

export const Route = createFileRoute("/scenes")({
  component: ScenesPage,
});

function ScenesPage() {
  const t = useT();
  const locale = useLocale();

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">{t.scenes.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          {t.scenes.intro(TEXT_BANK_TOTAL, SCENES.length)}
        </p>
        <p className="mt-1 text-xs text-faint">{t.scenes.alsoNote}</p>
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
                        {ids.map((id) => {
                          const primary = tagFor(id)?.hotspot === place;
                          return (
                            <Link
                              key={id}
                              to="/practice"
                              search={practiceSearch({ mode: "one", n: 1, id })}
                              aria-label={t.scenes.questionLink(id)}
                              className={
                                primary
                                  ? "inline-grid min-h-8 min-w-9 place-items-center rounded-md bg-paper px-1.5 text-xs tabular-nums text-ink no-underline hover:bg-good-soft"
                                  : "inline-grid min-h-8 min-w-9 place-items-center rounded-md px-1.5 text-xs tabular-nums text-faint no-underline ring-1 ring-line hover:bg-paper"
                              }
                            >
                              {id}
                            </Link>
                          );
                        })}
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
