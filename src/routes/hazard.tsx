import { createFileRoute } from "@tanstack/react-router";
import { HAZARD_VIDEOS } from "@/lib/bank";

export const Route = createFileRoute("/hazard")({
  component: HazardPage,
});

function HazardPage() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">危險感知影片</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          正式考約 5 題看影片再選答案，影片不在 1,090 題文字題庫裡。下面是公路局公布的 10
          支練習片。看的時候先找：哪裡會突然有人、車從死角出來、前車為什麼慢下來。
        </p>
      </header>
      <ol className="grid gap-4">
        {HAZARD_VIDEOS.map((src, i) => (
          <li key={src} className="rounded-xl bg-surface p-4 ring-1 ring-line">
            <p className="text-sm font-semibold">影片 {i + 1}</p>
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
              若畫面空白，改開公路局原始檔
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
