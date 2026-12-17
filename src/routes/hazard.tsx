import { createFileRoute } from "@tanstack/react-router";
import { useT } from "@/i18n";
import { HAZARD_VIDEOS, MOTC_RULES_URL, OFFICIAL_EXAM_URL } from "@/lib/bank";

export const Route = createFileRoute("/hazard")({
  component: HazardPage,
});

function HazardPage() {
  const t = useT();
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">{t.hazard.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{t.hazard.intro}</p>
      </header>
      <ol className="grid gap-4 md:grid-cols-2">
        {HAZARD_VIDEOS.map((src, i) => (
          <li key={src} className="rounded-xl bg-surface p-4 ring-1 ring-line">
            <p className="text-sm font-semibold">{t.hazard.video(i + 1)}</p>
            <video
              controls
              preload="none"
              playsInline
              className="mt-3 aspect-video w-full rounded-lg bg-ink"
              src={src}
            />
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex min-h-11 items-center text-sm text-primary"
            >
              {t.hazard.fallback}
            </a>
          </li>
        ))}
      </ol>
      <a
        href={OFFICIAL_EXAM_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        {t.hazard.officialExam}
      </a>
      <a
        href={MOTC_RULES_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        {t.hazard.rules}
      </a>
    </div>
  );
}
