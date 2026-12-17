import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "發生未預期的錯誤。";
}

export function AppErrorComponent({ error, reset }: ErrorComponentProps) {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 px-6 text-center">
      <TriangleAlert className="size-10 text-bad" strokeWidth={2} aria-hidden="true" />
      <h1 className="text-lg font-semibold">頁面出了點問題</h1>
      <p className="max-w-md break-words text-sm text-muted">{errorMessage(error)}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface"
      >
        重新載入
      </button>
    </div>
  );
}
