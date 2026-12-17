import { createFileRoute } from "@tanstack/react-router";
import { HAZARD_VIDEOS, MOTC_RULES_URL, OFFICIAL_EXAM_URL } from "@/lib/bank";

export const Route = createFileRoute("/hazard")({
  component: HazardPage,
});

function HazardPage() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">危險感知影片</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          官方新制題庫共 1,050 題；公路局公布的 115.1 版 PDF 含 808
          題文字題，不含危險感知題。正式筆試共 50 題、30 分鐘、85 分及格，其中 15
          題為危險感知題（30%）。此頁提供公路局 10
          支練習影片，並非完整危險感知題庫。考試規則及交通法規如有更新，請以交通部公告為準。觀看時留意遮蔽物、視線死角與交通參與者可能的動向。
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
      <a
        href={OFFICIAL_EXAM_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        前往監理服務網完整新制模擬考
      </a>
      <a
        href={MOTC_RULES_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        查閱交通部現行交通法規
      </a>
    </div>
  );
}
