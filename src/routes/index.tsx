import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripHorizontal,
  Maximize,
  Menu,
  Minus,
  MousePointer2,
  Plus,
  Rotate3d,
  Waypoints,
} from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { LabelBounds } from "@/components/three/hotspot-labels";
import type { FitInsets } from "@/components/three/scene-canvas";
import { SCENE_ANCHORS } from "@/components/three/anchors";
import { LanguageMenu } from "@/components/language-menu";
import { SiteMenu } from "@/components/site-menu";
import { useLocale, useT } from "@/i18n";
import { practiceSearch } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { useDraggable } from "@/lib/use-draggable";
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
  const panel = useDraggable("landing-related-panel");
  // Bump to frame every label (0 = the scene's normal view); bump zoom for the +/− buttons.
  const [fitToken, setFitToken] = useState(0);
  const [zoomCmd, setZoomCmd] = useState<{ token: number; factor: number } | null>(null);
  const fitAll = () => {
    setFitInsets(measureInsets());
    setFitToken((n) => n + 1);
  };
  // The list panel starts collapsed on phones so the scene stays visible above it.
  const [panelOpen, setPanelOpen] = useState(true);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const isNarrow = window.matchMedia("(max-width: 767px)").matches;
    setNarrow(isNarrow);
    setPanelOpen(!isNarrow);
  }, []);
  const headerRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const [fitInsets, setFitInsets] = useState<FitInsets>({ top: 0.1, bottom: 0.3 });
  /**
   * Screen fractions covered by our own controls (header, bottom buttons, the list panel
   * wherever it sits), measured from the real layout so fit-all frames the labels in the
   * free area.
   */
  const measureInsets = (): FitInsets => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (exploring) return { top: 0.08, bottom: 0.12 };
    const insets = {
      top: (headerRef.current?.getBoundingClientRect().bottom ?? 0) / H,
      bottom: 1 - (controlsRef.current?.getBoundingClientRect().top ?? H) / H,
      left: 0,
      right: 0,
    };
    const p = panel.ref.current?.getBoundingClientRect();
    if (overlay && p && p.height > 0) {
      if (p.width > W * 0.6) insets.bottom = Math.max(insets.bottom, 1 - p.top / H);
      else if (p.left + p.width / 2 < W / 2) insets.left = p.right / W;
      else insets.right = 1 - p.left / W;
    }
    return insets;
  };
  const zoomBy = (factor: number) => setZoomCmd((z) => ({ token: (z?.token ?? 0) + 1, factor }));
  // Turning the overlay on (or switching scenes with it on) frames all its labels.
  // The overview ("Fit all") is on demand only; toggling the overlay or switching scenes
  // returns to the scene's normal, in-the-scene view. Labels rearrange themselves instead.
  useEffect(() => {
    setFitToken(0);
  }, [overlay, scene]);

  /** Screen space label cards may use, measured from the real layout every frame. */
  const getLabelBounds = (): LabelBounds => {
    const H = window.innerHeight;
    if (exploring) return { top: 72, bottom: H - 8, avoid: [] };
    const avoid = [];
    const p = panel.ref.current?.getBoundingClientRect();
    if (p && p.height > 0) avoid.push({ x: p.left, y: p.top, w: p.width, h: p.height });
    return {
      top: headerRef.current?.getBoundingClientRect().bottom ?? 72,
      bottom: controlsRef.current?.getBoundingClientRect().top ?? H,
      avoid,
    };
  };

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
              zoomable={exploring}
              fitToken={fitToken}
              fitInsets={fitInsets}
              getLabelBounds={getLabelBounds}
              zoomCommand={zoomCmd}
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
        <>
          <button
            type="button"
            onClick={() => setExploring(false)}
            className="absolute right-4 top-4 z-50 inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-semibold text-ink shadow-lg md:right-6 md:top-6"
          >
            <Check className="size-4" aria-hidden="true" />
            {t.landing.done}
          </button>
          <div className="absolute bottom-6 right-4 z-50 flex flex-col items-end gap-2 md:right-6">
            <div className="flex flex-col overflow-hidden rounded-2xl bg-ink/70 ring-1 ring-surface/25 backdrop-blur-md">
              <button
                type="button"
                onClick={() => zoomBy(0.75)}
                aria-label={t.landing.zoomIn}
                title={t.landing.zoomIn}
                className="grid size-12 place-items-center text-surface hover:bg-surface/15"
              >
                <Plus className="size-5" aria-hidden="true" />
              </button>
              <span className="h-px bg-surface/20" aria-hidden="true" />
              <button
                type="button"
                onClick={() => zoomBy(1.33)}
                aria-label={t.landing.zoomOut}
                title={t.landing.zoomOut}
                className="grid size-12 place-items-center text-surface hover:bg-surface/15"
              >
                <Minus className="size-5" aria-hidden="true" />
              </button>
            </div>
            {overlay && (
              <button
                type="button"
                onClick={fitAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/70 px-4 text-sm font-medium text-surface ring-1 ring-surface/25 backdrop-blur-md hover:bg-surface/15"
              >
                <Maximize className="size-4" aria-hidden="true" />
                {t.landing.fitAll}
              </button>
            )}
            <p className="rounded-full bg-ink/60 px-3 py-1 text-xs text-surface/80 backdrop-blur-md">
              {t.landing.zoomHint}
            </p>
          </div>
        </>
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

        <header
          ref={headerRef}
          className="absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-3 p-4 md:p-6"
        >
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
              ref={panel.ref}
              aria-label={t.landing.relatedTitle(current.name[locale])}
              style={
                panel.pos ? { position: "fixed", left: panel.pos.x, top: panel.pos.y } : undefined
              }
              className={cn(
                "z-40 flex w-full max-w-lg flex-col rounded-2xl bg-ink/80 ring-1 ring-surface/15 backdrop-blur-md",
                panel.pos ? "w-[min(32rem,calc(100vw-1rem))] shadow-2xl" : "relative",
              )}
            >
              {/* Drag handle: move the panel off whatever it covers. Double-click resets it. */}
              <div
                {...panel.handleProps}
                role="button"
                tabIndex={0}
                aria-label={t.landing.dragPanel}
                title={t.landing.dragPanel}
                className="flex cursor-grab touch-none items-center gap-2 rounded-t-2xl px-4 pt-3 pb-2 select-none active:cursor-grabbing"
              >
                <GripHorizontal className="size-4 shrink-0 text-surface/60" aria-hidden="true" />
                <h2 className="flex-1 text-sm font-semibold">
                  {t.landing.relatedTitle(current.name[locale])}
                </h2>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onClick={() => setPanelOpen((v) => !v)}
                  aria-expanded={panelOpen}
                  aria-label={panelOpen ? t.landing.collapseList : t.landing.expandList}
                  title={panelOpen ? t.landing.collapseList : t.landing.expandList}
                  className="-my-1 -mr-2 grid size-9 place-items-center rounded-lg text-surface/80 hover:bg-surface/15"
                >
                  {panelOpen ? (
                    <ChevronDown className="size-4" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <ul
                hidden={!panelOpen}
                className="grid max-h-[30dvh] gap-1 overflow-y-auto px-3 pb-3 md:max-h-[38dvh] md:px-4 md:pb-4"
              >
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

          <div ref={controlsRef} className="flex flex-wrap gap-2">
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
            {overlay && (
              <button
                type="button"
                onClick={fitAll}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/30 px-4 text-sm font-medium text-surface ring-1 ring-surface/35 backdrop-blur-md hover:bg-surface/15"
              >
                <Maximize className="size-4" aria-hidden="true" />
                {t.landing.fitAll}
              </button>
            )}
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
