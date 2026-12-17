import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { practiceSearch } from "@/lib/bank";
import { explain } from "@/lib/explain";
import { score } from "@/lib/session";
import type { Choice, Question } from "@/lib/types";

export function SessionResult({
  questions,
  picks,
  exam,
  seconds,
  onRetake,
}: {
  questions: Question[];
  picks: Record<number, Choice>;
  exam: boolean;
  seconds: number;
  onRetake?: () => void;
}) {
  const { correct, total, percent } = score(questions, picks);
  const misses = questions.filter((q) => picks[q.id] !== q.answer);
  const [open, setOpen] = useState(true);
  // Captured once so the "practice again" link reshuffles without changing on re-render.
  const [seed] = useState(() => Date.now());

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-xl bg-ink px-5 py-6 text-surface">
        <p className="text-xs tracking-wide text-surface/70">
          {exam ? "文字題練習結果" : "這一輪"}
        </p>
        <p className="mt-2 font-display text-6xl font-semibold tabular-nums leading-none">
          {exam ? percent : correct}
          <span className="ml-2 font-sans text-lg font-medium text-surface/70">
            {exam ? "% 正確率" : ` / ${total}`}
          </span>
        </p>
        <p className="mt-3 text-sm text-surface/80">
          {exam
            ? `答對 ${correct}/${total} 題。這是文字題練習正確率；本站不含正式考試的危險感知與情境題。`
            : `答對 ${correct} 題。答錯的題會進錯題本，答對一次就移出。`}
        </p>
        <p className="mt-1 text-xs tabular-nums text-surface/60">
          用時 {Math.floor(seconds / 60)} 分 {seconds % 60} 秒
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {exam ? (
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface"
          >
            再練一回
          </button>
        ) : (
          <Link
            to="/practice"
            search={practiceSearch({ seed })}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline"
          >
            再練一輪易錯
          </Link>
        )}
        <Link
          to="/practice"
          search={practiceSearch({ mode: "mistakes", seed })}
          className="inline-flex min-h-11 items-center rounded-lg bg-surface px-4 text-sm font-medium text-ink no-underline ring-1 ring-line"
        >
          只複習錯題
        </Link>
      </div>

      <section>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="min-h-11 text-sm font-semibold"
        >
          {open ? "收合" : "展開"}作答紀錄 · {misses.length ? `${misses.length} 題需複習` : "全對"}
        </button>
        {open && (
          <ol className="mt-3 grid gap-3">
            {(misses.length ? misses : questions).map((item) => (
              <ReviewItem key={item.id} q={item} pick={picks[item.id]} />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function ReviewItem({ q, pick }: { q: Question; pick: Choice | undefined }) {
  const note = explain(q);
  const ok = pick === q.answer;
  return (
    <li className="rounded-xl bg-surface p-4 ring-1 ring-line">
      <p className="text-xs text-muted">
        題號 {q.id}
        <span className="px-1.5">{ok ? "答對" : "答錯"}</span>
        {note.hard ? "易錯" : ""}
      </p>
      {q.image && (
        <img
          src={q.image}
          alt={`官方題庫第 ${q.id} 題插圖`}
          className="mt-3 max-h-52 w-auto rounded-lg bg-paper object-contain p-3"
        />
      )}
      <p className="mt-1 text-sm font-medium leading-relaxed">
        {q.stem || "圖示題，請依插圖判讀。"}
      </p>
      {!ok && pick && <p className="mt-2 text-sm text-bad">你選了：{q.options[pick - 1]}</p>}
      {!ok && !pick && <p className="mt-2 text-sm text-bad">這題空白。</p>}
      <p className="mt-2 text-sm font-medium leading-relaxed">{note.lead}</p>
    </li>
  );
}
