import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Hash, House, ListChecks, Timer, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";

const NAV = [
  { to: "/", label: "首頁", icon: House, match: (path: string) => path === "/" },
  {
    to: "/practice",
    search: { mode: "traps" as const, n: 20, arch: "", cat: "", id: 0, seed: 0 },
    label: "易錯",
    icon: TriangleAlert,
    match: (path: string) => path.startsWith("/practice"),
  },
  { to: "/questions", label: "題目", icon: ListChecks, match: (path: string) => path.startsWith("/questions") },
  { to: "/exam", label: "文字題練習", icon: Timer, match: (path: string) => path.startsWith("/exam") },

  {
    to: "/sheet",
    label: "數字",
    icon: Hash,
    match: (path: string) => path.startsWith("/sheet") || path.startsWith("/hazard"),
  },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!useProgress.persist.hasHydrated()) void useProgress.persist.rehydrate();
  }, []);

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link to="/" className="flex min-h-11 items-center gap-2 no-underline">
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-full bg-primary"
            >
              <span className="size-2.5 rounded-full bg-surface" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold tracking-wide">機車筆試練習</span>
              <span className="block text-xs text-muted">公路局題庫 · 115.1 版</span>
            </span>
          </Link>
          <nav aria-label="主要" className="hidden items-center gap-1 sm:flex">
            {NAV.map((item) => {
              const on = item.match(path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  search={"search" in item ? item.search : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm no-underline",
                    on ? "bg-good-soft text-primary" : "text-muted hover:bg-paper hover:text-ink",
                  )}
                >
                  <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-6 pb-24 sm:pb-10">{children}</main>
      <nav
        aria-label="行動"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur sm:hidden"
      >
        <ul className="grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
          {NAV.map((item) => {
            const on = item.match(path);
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  to={item.to}
                  search={"search" in item ? item.search : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs no-underline",
                    on ? "text-primary" : "text-muted",
                  )}
                >
                  <Icon className="size-5" strokeWidth={on ? 2.25 : 1.75} aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
