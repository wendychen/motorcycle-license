import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { useT } from "@/i18n";

export function AppErrorComponent({ error, reset }: ErrorComponentProps) {
  const t = useT();
  const message =
    error instanceof Error && error.message
      ? error.message
      : typeof error === "string" && error
        ? error
        : t.error.fallback;
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 px-6 text-center">
      <TriangleAlert className="size-10 text-bad" strokeWidth={2} aria-hidden="true" />
      <h1 className="text-lg font-semibold">{t.error.title}</h1>
      <p className="max-w-md break-words text-sm text-muted">{message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface"
      >
        {t.error.retry}
      </button>
    </div>
  );
}
