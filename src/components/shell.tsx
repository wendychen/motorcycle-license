import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Hash, House, Map as MapIcon, Timer, TriangleAlert } from "lucide-react";
import { LanguageMenu } from "@/components/language-menu";
import { useT } from "@/i18n";
import { practiceSearch } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { loadProgress } from "@/lib/progress";

const NAV = [
  { to: "/", key: "home", icon: House, match: (path: string) => path === "/" },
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

  useEffect(loadProgress, []);

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4">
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
            <nav aria-label={t.shell.navMain} className="hidden items-center gap-1 sm:flex">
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
            <LanguageMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-6 pb-24 sm:pb-10">{children}</main>
      <nav
        aria-label={t.shell.navMobile}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur sm:hidden"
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
