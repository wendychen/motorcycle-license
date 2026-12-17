import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Menu, MousePointer2, Rotate3d, Waypoints } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { SCENE_ANCHORS } from "@/components/three/anchors";
import { LanguageMenu } from "@/components/language-menu";
import { SiteMenu } from "@/components/site-menu";
import { useLocale, useT } from "@/i18n";
import { practiceSearch } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { idsForHotspot, idsForScene, SCENES, type HotspotId, type SceneId } from "@/lib/scenes";

export const Route = createFileRoute("/")({
  component: Landing,
});

// three.js is large: load it in the browser only, after the page is interactive.
const SceneCanvas = lazy(() => import("@/components/three/scene-canvas"));

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Full-screen 3D landing: you arrive on a Taiwanese street; everything else is in the menu. */
function Landing() {
  const t = useT();
  const locale = useLocale();
  const [scene, setScene] = useState<SceneId>("city-street");
  const [ready, setReady] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  /** Related-question labels in the scene plus the list panel. */
  const [overlay, setOverlay] = useState(false);
  /** Explore: interface hidden, drag/swipe to look around (also on touch screens). */
  const [exploring, setExploring] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!exploring) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExploring(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [exploring]);

  useEffect(() => {
    setFinePointer(window.matchMedia("(pointer: fine)").matches);
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    let cancelled = false;
    // Road signs are drawn with the page font, so wait for it before building textures.
    if (supportsWebGL()) document.fonts.ready.then(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const current = SCENES.find((s) => s.id === scene)!;
  const count = idsForScene(scene).length;
  const spots = useMemo(
    () =>
      current.hotspots.map((h) => {
        const place = `${scene}/${h.id}` as HotspotId;
        return {
          place,
          name: h.name[locale],
          ids: idsForHotspot(place),
          anchor: SCENE_ANCHORS[scene][h.id],
        };
      }),
    [current, scene, locale],
  );
  const labels = spots.flatMap((s) => (s.anchor ? [{ ...s, anchor: s.anchor }] : []));
  const practisePlace = (place: string) =>
    navigate({ to: "/practice", search: practiceSearch({ mode: "spot", place }) });
  // Passing the spot lets previous/next on the practice page walk that spot's questions.
  const practiseQuestion = (id: number, place: string) =>
    navigate({ to: "/practice", search: practiceSearch({ mode: "one", n: 1, id, place }) });

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-ink text-surface">
      {/* Pre-rendered still: shown while three.js loads, and when WebGL isn't available. */}
      <img
        src={`/scenes/${scene}.jpg`}
        alt={t.home.hero.sceneAlt(current.name[locale])}
        className="absolute inset-0 size-full object-cover"
      />
      {ready && (
        <div className="absolute inset-0">
          <Suspense fallback={null}>
            <SceneCanvas
              scene={scene}
              interactive={finePointer || exploring}
              sway={!finePointer && !exploring}
              labels={overlay ? labels : undefined}
              onPlace={practisePlace}
              onQuestion={practiseQuestion}
              labelText={{ practise: t.landing.practiseSpot, question: t.scenes.questionLink }}
              active={visible && !menuOpen}
              reducedMotion={reducedMotion}
              initialQuality={finePointer ? "high" : "low"}
            />
          </Suspense>
        </div>
      )}

      {exploring && (
        <button
          type="button"
          onClick={() => setExploring(false)}
          className="absolute right-4 top-4 z-20 inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-semibold text-ink shadow-lg md:right-6 md:top-6"
        >
          <Check className="size-4" aria-hidden="true" />
          {t.landing.done}
        </button>
      )}
      <div className={cn("contents", exploring && "hidden")}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-ink/60 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-ink/85 via-ink/35 to-transparent"
        />

        <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-3 p-4 md:p-6">
          <Link to="/" className="flex min-h-11 items-center gap-2.5 text-surface no-underline">
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-full bg-surface/95"
            >
              <span className="size-3 rounded-full bg-primary" />
            </span>
            <span className="text-sm font-semibold tracking-wide">{t.shell.appName}</span>
          </Link>
          <div className="flex items-center gap-1">
            <LanguageMenu tone="dark" />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface/10 px-4 text-sm font-medium ring-1 ring-surface/25 backdrop-blur-md hover:bg-surface/20"
            >
              <Menu className="size-4" aria-hidden="true" />
              {t.menu.open}
            </button>
          </div>
        </header>

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-4 md:p-8 lg:gap-6">
          {overlay ? (
            <section
              aria-label={t.landing.relatedTitle(current.name[locale])}
              className="relative z-40 max-h-[34dvh] w-full md:max-h-[42dvh] max-w-lg overflow-y-auto rounded-2xl bg-ink/80 p-3 ring-1 ring-surface/15 backdrop-blur-md md:p-4"
            >
              <h2 className="px-1 text-sm font-semibold">
                {t.landing.relatedTitle(current.name[locale])}
              </h2>
              <ul className="mt-2 grid gap-1">
                {spots.map((spot) => (
                  <li key={spot.place} className="rounded-xl px-1 py-1.5">
                    <button
                      type="button"
                      onClick={() => practisePlace(spot.place)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium hover:underline"
                    >
                      <span>{spot.name}</span>
                      <span className="shrink-0 text-xs text-surface/70">
                        {t.scenes.practiceSpot(spot.ids.length)}
                      </span>
                    </button>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {spot.ids.slice(0, 8).map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => practiseQuestion(id, spot.place)}
                          aria-label={t.scenes.questionLink(id)}
                          className="min-h-8 min-w-9 rounded-md bg-surface/12 px-1.5 text-xs tabular-nums hover:bg-surface hover:text-ink"
                        >
                          {id}
                        </button>
                      ))}
                      {spot.ids.length > 8 && (
                        <button
                          type="button"
                          onClick={() => practisePlace(spot.place)}
                          className="min-h-8 px-1.5 text-xs text-surface/70 hover:text-surface"
                        >
                          +{spot.ids.length - 8}
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-[0.18em] text-surface/70">
                {current.name[locale]} · {t.landing.spots(current.hotspots.length)}
              </p>
              <h1 className="mt-2 text-balance text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
                {t.landing.tagline}
              </h1>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  to="/practice"
                  search={practiceSearch({ mode: "scene", place: scene })}
                  className="inline-flex min-h-12 items-center rounded-full bg-surface px-5 text-sm font-semibold text-ink no-underline transition-transform hover:scale-[1.02]"
                >
                  {t.home.hero.practiceScene(count)}
                </Link>
                <Link
                  to="/exam"
                  className="inline-flex min-h-12 items-center rounded-full px-5 text-sm font-semibold text-surface no-underline ring-1 ring-surface/40 backdrop-blur-md hover:bg-surface/10"
                >
                  {t.landing.exam}
                </Link>
              </div>
              {finePointer && ready && (
                <p className="mt-4 hidden items-center gap-1.5 text-xs text-surface/55 lg:flex">
                  <MousePointer2 className="size-3.5" aria-hidden="true" />
                  {t.home.hero.dragHint}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={overlay}
              onClick={() => setOverlay((v) => !v)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 backdrop-blur-md transition",
                overlay
                  ? "bg-surface text-ink ring-surface"
                  : "bg-ink/30 text-surface ring-surface/35 hover:bg-surface/15",
              )}
            >
              <Waypoints className="size-4" aria-hidden="true" />
              {t.landing.related}
            </button>
            <button
              type="button"
              onClick={() => setExploring(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/30 px-4 text-sm font-medium text-surface ring-1 ring-surface/35 backdrop-blur-md hover:bg-surface/15"
            >
              <Rotate3d className="size-4" aria-hidden="true" />
              {t.landing.explore}
            </button>
          </div>

          <ul
            aria-label={t.home.hero.scenesLabel}
            // Always a single row: all ten fit on wide screens; narrower screens scroll sideways.
            className="-mx-1 flex snap-x flex-nowrap gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]"
          >
            {SCENES.map((s) => {
              const on = s.id === scene;
              return (
                <li key={s.id} className="shrink-0 snap-start">
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={s.name[locale]}
                    title={s.name[locale]}
                    onClick={() => setScene(s.id)}
                    className={cn(
                      "group relative block w-20 overflow-hidden rounded-xl ring-2 transition md:w-24 xl:w-28",
                      on ? "ring-surface" : "ring-surface/0 hover:ring-surface/50",
                    )}
                  >
                    <img
                      src={`/scenes/${s.id}-thumb.jpg`}
                      alt=""
                      width={192}
                      height={120}
                      loading="lazy"
                      className={cn(
                        "aspect-[8/5] w-full object-cover transition duration-300",
                        on
                          ? "opacity-100"
                          : "opacity-60 grayscale-[35%] group-hover:opacity-100 group-hover:grayscale-0",
                      )}
                    />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-ink/85 to-transparent px-1.5 pt-3 pb-1 text-left text-[10px] font-medium">
                      {s.name[locale]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <SiteMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </main>
  );
}
