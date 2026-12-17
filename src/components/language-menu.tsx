import { Check, Languages } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { LOCALES, useLocale, useSetLocale, useT, type Locale } from "@/i18n";
import { cn } from "@/lib/cn";

/** Each language is named in itself, so it's recognisable whichever one is active. */
const NAMES: Record<Locale, { label: string; short: string }> = {
  "zh-TW": { label: "繁體中文", short: "中" },
  en: { label: "English", short: "EN" },
};

/** `tone="dark"` styles it for use over the full-screen 3D scene. */
export function LanguageMenu({ tone = "light" }: { tone?: "light" | "dark" }) {
  const t = useT();
  const locale = useLocale();
  const setLocale = useSetLocale();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    // Move focus into the menu so keyboard users land on the current choice.
    root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onMenuKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [
      ...(root.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []),
    ];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  }

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t.shell.language}: ${NAMES[locale].label}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm",
          tone === "dark"
            ? "text-surface/90 hover:bg-surface/15 hover:text-surface"
            : "text-muted hover:bg-paper hover:text-ink",
        )}
      >
        <Languages className="size-4" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-medium">{NAMES[locale].short}</span>
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={t.shell.language}
          onKeyDown={onMenuKey}
          className="absolute right-0 top-full z-30 mt-1 min-w-40 rounded-xl bg-surface p-1 shadow-lg ring-1 ring-line"
        >
          {LOCALES.map((option) => {
            const on = option === locale;
            return (
              <button
                key={option}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                lang={option === "en" ? "en" : "zh-Hant-TW"}
                onClick={() => {
                  setOpen(false);
                  button.current?.focus();
                  if (!on) setLocale(option);
                }}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm",
                  on ? "bg-good-soft font-medium text-primary" : "text-ink hover:bg-paper",
                )}
              >
                {NAMES[option].label}
                {on && <Check className="size-4" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
