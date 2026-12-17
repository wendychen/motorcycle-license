import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useT } from "@/i18n";
import { practiceSearch } from "@/lib/bank";
import type { PracticeSearch } from "@/lib/types";

type Item = {
  label: string;
  to: "/hub" | "/scenes" | "/practice" | "/exam" | "/sheet" | "/hazard" | "/admin" | "/mistakes";
  hash?: string;
  search?: PracticeSearch;
};

/** Full-screen menu: everything that isn't the 3D landing view lives here. */
export function SiteMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const groups: { title: string; items: Item[] }[] = [
    {
      title: t.menu.practice,
      items: [
        { label: t.scenes.title, to: "/scenes" },
        { label: t.practice.titles.traps, to: "/practice", search: practiceSearch() },
        { label: t.exam.title, to: "/exam" },
        {
          label: t.practice.titles.mistakes,
          to: "/practice",
          search: practiceSearch({ mode: "mistakes" }),
        },
        {
          label: t.home.tools.signs,
          to: "/practice",
          search: practiceSearch({ mode: "signs", n: 15 }),
        },
        {
          label: t.practice.titles.unseen,
          to: "/practice",
          search: practiceSearch({ mode: "unseen", n: 15 }),
        },
      ],
    },
    {
      title: t.menu.reference,
      items: [
        { label: t.hub.title, to: "/hub" },
        { label: t.plan.title, to: "/hub", hash: "plan" },
        { label: t.sheet.title, to: "/sheet" },
        { label: t.hazard.title, to: "/hazard" },
        {
          label: t.practice.titles.bookmarks,
          to: "/practice",
          search: practiceSearch({ mode: "bookmarks" }),
        },
        { label: t.mistakes.title, to: "/mistakes" },
        { label: t.admin.title, to: "/admin" },
      ],
    },
  ];

  return (
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={t.menu.open}
      className="fixed inset-0 z-50 overflow-y-auto bg-ink/92 text-surface backdrop-blur-xl"
    >
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 py-5 md:px-8">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.menu.close}
            className="grid size-11 place-items-center rounded-full ring-1 ring-surface/30 hover:bg-surface/10"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <nav className="grid flex-1 content-center gap-10 py-8 md:grid-cols-2">
          {groups.map((group) => (
            <section key={group.title}>
              <h2 className="text-xs font-medium tracking-[0.2em] text-surface/55 uppercase">
                {group.title}
              </h2>
              <ul className="mt-4 grid gap-1">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      search={item.search}
                      hash={item.hash}
                      onClick={onClose}
                      className="block py-1.5 text-2xl font-semibold text-surface no-underline transition-colors hover:text-[#8fe0b5] md:text-3xl"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </div>
  );
}
