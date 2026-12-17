import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Cloud,
  CloudAlert,
  Hash,
  LayoutGrid,
  LoaderCircle,
  Map as MapIcon,
  Menu,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { LanguageMenu } from "@/components/language-menu";
import { SiteMenu } from "@/components/site-menu";
import { useT } from "@/i18n";
import { practiceSearch } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { loadProgress } from "@/lib/progress";
import { loadExplanations } from "@/lib/explanations";
import { startSync, useAccount } from "@/lib/sync";

const NAV = [
  { to: "/hub", key: "hub", icon: LayoutGrid, match: (path: string) => path.startsWith("/hub") },
  {
    to: "/scenes",
    key: "scenes",
    icon: MapIcon,
    match: (path: string) => path.startsWith("/scenes"),
  },
  {
    to: "/practice",
    search: practiceSearch(),
    key: "traps",
    icon: TriangleAlert,
    match: (path: string) => path.startsWith("/practice"),
  },
  { to: "/exam", key: "exam", icon: Timer, match: (path: string) => path.startsWith("/exam") },
  { to: "/sheet", key: "sheet", icon: Hash, match: (path: string) => path.startsWith("/sheet") },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const t = useT();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadProgress();
    // After local progress loads: check the admin session and, if signed in, sync.
    void startSync();
    void loadExplanations();
  }, []);
  const account = useAccount();
  const cloudLabel =
    account.status === "error"
      ? t.admin.cloudError
      : account.status === "syncing"
        ? t.admin.cloudSyncing
        : t.admin.cloudSynced;

  // The landing page is a full-screen 3D scene with its own floating controls.
  if (path === "/") return <>{children}</>;

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 md:px-6 lg:px-8">
          <Link to="/" className="flex min-h-11 min-w-0 items-center gap-2 no-underline">
            <span
              aria-hidden="true"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-primary"
            >
              <span className="size-2.5 rounded-full bg-surface" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold tracking-wide">
                {t.shell.appName}
              </span>
              <span className="block truncate text-xs text-muted">{t.shell.edition}</span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <nav aria-label={t.shell.navMain} className="hidden items-center gap-1 lg:flex">
              {NAV.map((item) => {
                const on = item.match(path);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.key}
                    to={item.to}
                    search={"search" in item ? item.search : undefined}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm no-underline",
                      on ? "bg-good-soft text-primary" : "text-muted hover:bg-paper hover:text-ink",
                    )}
                  >
                    <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    {t.shell.nav[item.key]}
                  </Link>
                );
              })}
            </nav>
            {account.admin && account.syncAvailable && (
              <Link
                to="/admin"
                title={cloudLabel}
                aria-label={cloudLabel}
                className="grid size-11 place-items-center rounded-lg text-muted hover:bg-paper"
              >
                {account.status === "syncing" ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : account.status === "error" ? (
                  <CloudAlert className="size-4 text-bad" aria-hidden="true" />
                ) : (
                  <Cloud className="size-4 text-primary" aria-hidden="true" />
                )}
              </Link>
            )}
            <LanguageMenu />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.menu.open}
              aria-haspopup="dialog"
              className="grid size-11 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
            >
              <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <SiteMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-28 md:px-6 lg:px-8 lg:pb-12">
        {children}
      </main>
      <nav
        aria-label={t.shell.navMobile}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur lg:hidden print:hidden"
      >
        <ul className="grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
          {NAV.map((item) => {
            const on = item.match(path);
            const Icon = item.icon;
            return (
              <li key={item.key}>
                <Link
                  to={item.to}
                  search={"search" in item ? item.search : undefined}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs no-underline",
                    on ? "text-primary" : "text-muted",
                  )}
                >
                  <Icon className="size-5" strokeWidth={on ? 2.25 : 1.75} aria-hidden="true" />
                  {t.shell.nav[item.key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
