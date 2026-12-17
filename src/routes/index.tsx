import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ARCHES,
  BANK_NOTE,
  TEXT_BANK_TOTAL,
  BANK_SOURCE_URL,
  MOTC_RULES_URL,
  OFFICIAL_EXAM_URL,
  practiceSearch,
  topicGroups,
  topicLabel,
  hardSummary,
  questionsInArch,
  searchQuestions,
} from "@/lib/bank";
import { needsReview, useProgress } from "@/lib/progress";
import type { PracticeSearch } from "@/lib/types";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const stats = useProgress((s) => s.stats);
  const exams = useProgress((s) => s.exams);
  const reset = useProgress((s) => s.reset);
  const [query, setQuery] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const groups = useMemo(() => topicGroups(), []);
  const hits = useMemo(() => searchQuestions(query), [query]);

  const seen = Object.values(stats).filter((s) => s.seen > 0).length;
  const right = Object.values(stats).reduce((n, s) => n + s.right, 0);
  const wrong = Object.values(stats).reduce((n, s) => n + s.wrong, 0);
  const attempts = right + wrong;
  const accuracy = attempts ? Math.round((right / attempts) * 100) : 0;
  const review = Object.values(stats).filter(needsReview).length;
  const best = exams.reduce((n, e) => Math.max(n, e.score), 0);
  const hardSeen = hardSummary(stats);

  return (
    <div className="flex flex-col gap-6">
      <section className="relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-2xl bg-ink px-5 py-6 text-surface sm:min-h-96 sm:px-8 sm:py-8">
        <img
          src="/motorcycle-hero.png"
          alt="停在台灣山路觀景處的深綠色街車，遠方是晨霧中的山巒"
          className="absolute inset-0 -z-20 size-full object-cover object-[62%_center]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-ink/95 via-ink/75 to-ink/20"
        />
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.16em] text-surface/75">
            機車筆試・公路局題庫 115.1 版
          </p>
          <h1 className="mt-3 text-balance text-3xl font-semibold leading-tight sm:text-4xl">
            轉油門可以很猛，
            <br className="hidden sm:block" />
            選答案要很穩。
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-surface/85">
            808 題文字題，從易錯題到正式配比模擬，一步步把考照準備好。正式筆試 50 題、30 分鐘，85
            分及格。
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/practice"
              search={practiceSearch({ mode: "traps", n: 15 })}
              className="inline-flex min-h-12 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface no-underline transition-colors hover:bg-primary-2"
            >
              從易錯 15 題開始
            </Link>
            <Link
              to="/exam"
              className="inline-flex min-h-12 items-center rounded-lg border border-surface/50 bg-surface/10 px-4 text-sm font-semibold text-surface no-underline backdrop-blur-sm transition-colors hover:bg-surface/20"
            >
              文字題模擬考
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="做過" value={String(seen)} hint={`/ ${TEXT_BANK_TOTAL}`} />
        <Stat
          label="正確率"
          value={attempts ? `${accuracy}%` : "—"}
          hint={attempts ? `${attempts} 次作答` : "還沒開始"}
        />
        <Stat label="待複習" value={String(review)} hint="最近一次答錯" />
        <Stat
          label="最佳正確率"
          value={exams.length ? `${best}%` : "—"}
          hint={exams.length ? "文字題練習" : "尚未練習"}
        />
      </section>

      {hardSeen.attempts > 0 && (
        <p className="text-sm text-muted">
          易錯題正確率 {hardSeen.rate}%。數字題、否定題和圖示題值得多花時間。
        </p>
      )}

      <section>
        <h2 className="text-sm font-semibold">機車文字題庫三個架構</h2>
        <ol className="mt-3 grid gap-3">
          {ARCHES.map((arch) => {
            const list = questionsInArch(arch.id);
            const done = list.filter((q) => (stats[q.id]?.seen ?? 0) > 0).length;
            const topics = groups.filter((g) => g.arch === arch.id);
            return (
              <li key={arch.id} className="rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">
                      架構{arch.numeral} · {arch.from}–{arch.to} · 正式配比 {arch.examShare}%
                    </p>
                    <h3 className="mt-1 font-semibold">{arch.title}</h3>
                    <p className="mt-1 text-sm text-muted">{arch.blurb}</p>
                  </div>
                  <p className="font-display text-2xl font-semibold tabular-nums text-primary">
                    {done}
                    <span className="font-sans text-xs font-medium text-muted">/{list.length}</span>
                  </p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${Math.round((done / list.length) * 100)}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    to="/practice"
                    search={practiceSearch({ mode: "arch", arch: arch.id, n: 20 })}
                    className="inline-flex min-h-10 items-center rounded-lg bg-good-soft px-3 text-sm font-medium text-primary no-underline"
                  >
                    抽 20 題
                  </Link>
                  {topics.map((topic) => (
                    <Link
                      key={topic.name}
                      to="/practice"
                      search={practiceSearch({ mode: "topic", topic: topic.name, n: 15 })}
                      className="inline-flex min-h-10 items-center rounded-lg bg-paper px-3 text-xs text-ink no-underline"
                    >
                      {topicLabel(topic.name)}
                      <span className="ml-1 tabular-nums text-faint">{topic.count}</span>
                    </Link>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "mistakes", n: 20 })}
          title="錯題本"
          body={review ? `${review} 題還沒訂正。答對一次就移出。` : "答錯的題會堆在這裡。"}
        />
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "signs", n: 15 })}
          title="圖示題"
          body="圖示題直接附上官方題庫插圖，按圖判讀。"
        />
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "unseen", n: 15 })}
          title="還沒做過"
          body="只抽這台裝置沒出現過的題。"
        />
        <Tool to="/sheet" title="必背數字" body="罰鍰、距離、速度、年限。選項故意放得很近。" />
        <Tool
          to="/hazard"
          title="危險感知影片"
          body="正式考試有 15 題危險感知題（30%）；808 題文字 PDF 不含此類題目。本站另提供公路局 10 支練習影片。"
        />
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "bookmarks", n: 20 })}
          title="收藏"
          body="作答時按書籤，之後集中再看。"
        />
      </section>

      <section>
        <label htmlFor="q" className="text-sm font-semibold">
          搜題號或關鍵字
        </label>
        <input
          id="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="例如 酒測、30公尺、42"
          className="mt-2 h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
        />
        {query.trim() && (
          <ul className="mt-2 grid gap-2">
            {hits.length === 0 && <li className="text-sm text-muted">沒有相符的題。</li>}
            {hits.map((q) => (
              <li key={q.id}>
                <Link
                  to="/practice"
                  search={practiceSearch({ mode: "one", id: q.id, n: 1 })}
                  className="block rounded-lg bg-surface px-3 py-3 text-sm no-underline ring-1 ring-line"
                >
                  <span className="text-xs text-muted">題號 {q.id}</span>
                  <span className="mt-0.5 block leading-relaxed">
                    {q.stem || q.options[q.answer - 1]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="border-t border-line pt-4 text-xs leading-relaxed text-faint">
        題目與答案依{BANK_NOTE}整理；此 PDF 是完整 1,050 題新制題庫中的 808
        題文字題，圖示題已附上題庫原圖。法規如有更新，請以交通部法規查詢系統公告為準。進度只存在這台裝置。
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          <a
            href={BANK_SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 text-primary underline"
          >
            開啟公路局機車題庫 PDF
          </a>
          <a
            href={MOTC_RULES_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 text-primary underline"
          >
            交通部法規查詢系統
          </a>
          <a
            href={OFFICIAL_EXAM_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 text-primary underline"
          >
            監理服務網完整新制模擬考
          </a>
        </div>
        <div className="mt-3">
          {confirmReset ? (
            <span className="flex flex-wrap items-center gap-2">
              <span>清除這台裝置上的練習紀錄？</span>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setConfirmReset(false);
                }}
                className="min-h-10 text-bad"
              >
                清除
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="min-h-10">
                取消
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="min-h-10">
              清除練習紀錄
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl bg-surface px-3 py-3 ring-1 ring-line">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-faint">{hint}</p>
    </div>
  );
}

function Tool({
  to,
  search,
  title,
  body,
}: {
  to: "/practice" | "/sheet" | "/hazard";
  search?: PracticeSearch;
  title: string;
  body: string;
}) {
  return (
    <Link
      to={to}
      search={search}
      className="rounded-xl bg-surface p-4 no-underline ring-1 ring-line"
    >
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
    </Link>
  );
}
