import { createFileRoute, Link } from "@tanstack/react-router";
import { Menu, MousePointer2 } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { LanguageMenu } from "@/components/language-menu";
import { SiteMenu } from "@/components/site-menu";
import { useLocale, useT } from "@/i18n";
import { practiceSearch } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { idsForScene, SCENES, type SceneId } from "@/lib/scenes";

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
              interactive={finePointer}
              sway={!finePointer}
              active={visible && !menuOpen}
              reducedMotion={reducedMotion}
              initialQuality={finePointer ? "high" : "low"}
            />
          </Suspense>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-ink/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-ink/85 via-ink/35 to-transparent"
      />

      <header className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 md:p-6">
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

      <SiteMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </main>
  );
}
