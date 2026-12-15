import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ARCHES,
  BANK_NOTE,
  BANK_TOTAL,
  categoryGroups,
  hardSummary,
  questionsInArch,
  searchQuestions,
} from "@/lib/bank";
import { needsReview, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  component: Home,
});

const searchEmpty = { mode: "traps" as const, n: 20, arch: "", cat: "", id: 0, seed: 0 };

function Home() {
  const stats = useProgress((s) => s.stats);
  const exams = useProgress((s) => s.exams);
  const reset = useProgress((s) => s.reset);
  const [query, setQuery] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const groups = useMemo(() => categoryGroups(), []);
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
      <section className="rounded-xl bg-ink px-5 py-6 text-surface sm:px-7">
        <p className="text-xs tracking-wide text-surface/65">115 年 6 月 30 日起 · 50 題選擇 · 30 分鐘</p>
        <h1 className="mt-2 text-2xl font-semibold leading-snug sm:text-3xl">
          先把會錯的題目練到不會錯。
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-surface/75">
          正式考 50 題、每題 2 分、85 分及格，最多錯 7 題。其中約 5 題是危險感知影片。這裡用公路局{" "}
          {BANK_TOTAL.toLocaleString()} 題文字題庫練判斷，每題都寫出為什麼。
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/practice"
            search={{ ...searchEmpty, mode: "traps", n: 15 }}
            className="inline-flex min-h-12 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface no-underline"
          >
            易錯 15 題
          </Link>
          <Link
            to="/exam"
            className="inline-flex min-h-12 items-center rounded-lg bg-surface px-4 text-sm font-semibold text-ink no-underline"
          >
            模擬考 50 題
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="做過" value={String(seen)} hint={`/ ${BANK_TOTAL}`} />
        <Stat label="正確率" value={attempts ? `${accuracy}%` : "—"} hint={attempts ? `${attempts} 次作答` : "還沒開始"} />
        <Stat label="待複習" value={String(review)} hint="錯比對多的題" />
        <Stat label="最佳模擬" value={exams.length ? String(best) : "—"} hint={exams.length ? "分" : "尚未應考"} />
      </section>

      {hardSeen.attempts > 0 && (
        <p className="text-sm text-muted">
          易錯題正確率 {hardSeen.rate}%。數字題、否定題和標誌題決定能不能穩過 85。
        </p>
      )}

      <section>
        <h2 className="text-sm font-semibold">三個架構</h2>
        <ol className="mt-3 grid gap-3">
          {ARCHES.map((arch) => {
            const list = questionsInArch(arch.id);
            const done = list.filter((q) => (stats[q.id]?.seen ?? 0) > 0).length;
            const cats = groups.filter((g) => g.arch === arch.id);
            return (
              <li key={arch.id} className="rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">
                      架構{arch.numeral} · {arch.from}–{arch.to}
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
                    search={{ ...searchEmpty, mode: "arch", arch: arch.id, n: 20 }}
                    className="inline-flex min-h-10 items-center rounded-lg bg-good-soft px-3 text-sm font-medium text-primary no-underline"
                  >
                    抽 20 題
                  </Link>
                  {cats.map((cat) => (
                    <Link
                      key={cat.name}
                      to="/practice"
                      search={{ ...searchEmpty, mode: "category", cat: cat.name, n: 15 }}
                      className="inline-flex min-h-10 items-center rounded-lg bg-paper px-3 text-xs text-ink no-underline"
                    >
                      {cat.name}
                      <span className="ml-1 tabular-nums text-faint">{cat.count}</span>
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
          search={{ ...searchEmpty, mode: "mistakes", n: 20 }}
          title="錯題本"
          body={review ? `${review} 題還沒訂正。訂正一次就移出。` : "答錯的題會堆在這裡。"}
        />
        <Tool
          to="/practice"
          search={{ ...searchEmpty, mode: "signs", n: 15 }}
          title="標誌圖"
          body="185 題看圖作答。形狀相近的最容易混。"
        />
        <Tool
          to="/practice"
          search={{ ...searchEmpty, mode: "unseen", n: 15 }}
          title="還沒做過"
          body="只抽這台裝置沒出現過的題。"
        />
        <Tool to="/sheet" title="必背數字" body="罰鍰、距離、速度、年限。選項故意放得很近。" />
        <Tool to="/hazard" title="危險感知影片" body="公路局 10 支影片。正式考大約抽 5 題。" />
        <Tool
          to="/practice"
          search={{ ...searchEmpty, mode: "bookmarks", n: 20 }}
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
                  search={{ ...searchEmpty, mode: "one", id: q.id, n: 1 }}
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
        題目與答案整理自{BANK_NOTE}，題號對得上官方題庫。解釋是依正確選項寫的讀書筆記，不是公路局釋義。進度只存在這台裝置。
        <div className="mt-3">
          {confirmReset ? (
            <span className="flex flex-wrap items-center gap-2">
              <span>清除這台裝置上的練習紀錄？</span>
              <button type="button" onClick={() => { reset(); setConfirmReset(false); }} className="min-h-10 text-bad">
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
  search?: {
    mode: "traps" | "mistakes" | "signs" | "unseen" | "bookmarks" | "arch" | "category" | "random" | "one";
    n: number;
    arch: string;
    cat: string;
    id: number;
    seed: number;
  };
  title: string;
  body: string;
}) {
  return (
    <Link to={to} search={search} className="rounded-xl bg-surface p-4 no-underline ring-1 ring-line">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
    </Link>
  );
}
