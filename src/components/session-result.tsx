import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useLocale, useT } from "@/i18n";
import { practiceSearch, questionText } from "@/lib/bank";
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
  const t = useT();
  const { correct, total, percent } = score(questions, picks);
  const misses = questions.filter((q) => picks[q.id] !== q.answer);
  const [open, setOpen] = useState(true);
  // Captured once so the "practice again" link reshuffles without changing on re-render.
  const [seed] = useState(() => Date.now());

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <section className="rounded-xl bg-ink px-5 py-6 text-surface">
        <p className="text-xs tracking-wide text-surface/70">
          {exam ? t.result.examEyebrow : t.result.practiceEyebrow}
        </p>
        <p className="mt-2 font-display text-6xl font-semibold tabular-nums leading-none">
          {exam ? percent : correct}
          <span className="ml-2 font-sans text-lg font-medium text-surface/70">
            {exam ? t.result.percentSuffix : t.result.outOf(total)}
          </span>
        </p>
        <p className="mt-3 text-sm text-surface/80">
          {exam ? t.result.examSummary(correct, total) : t.result.practiceSummary(correct)}
        </p>
        <p className="mt-1 text-xs tabular-nums text-surface/60">
          {t.result.time(Math.floor(seconds / 60), seconds % 60)}
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {exam ? (
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface"
          >
            {t.result.retakeExam}
          </button>
        ) : (
          <Link
            to="/practice"
            search={practiceSearch({ seed })}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline"
          >
            {t.result.againTraps}
          </Link>
        )}
        <Link
          to="/practice"
          search={practiceSearch({ mode: "mistakes", seed })}
          className="inline-flex min-h-11 items-center rounded-lg bg-surface px-4 text-sm font-medium text-ink no-underline ring-1 ring-line"
        >
          {t.result.reviewMistakes}
        </Link>
      </div>

      <section>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="min-h-11 text-sm font-semibold"
        >
          {t.result.toggleLog(open, misses.length)}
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
  const t = useT();
  const { stem, options } = questionText(q, useLocale());
  const note = explain(q);
  const ok = pick === q.answer;
  return (
    <li className="rounded-xl bg-surface p-4 ring-1 ring-line">
      <p className="text-xs text-muted">
        {t.result.questionNo(q.id)}
        <span className="px-1.5">{ok ? t.result.right : t.result.wrong}</span>
        {note.hard ? t.result.hardTag : ""}
      </p>
      {q.image && (
        <img
          src={q.image}
          alt={t.question.imageAlt(q.id)}
          className="mt-3 max-h-52 w-auto rounded-lg bg-paper object-contain p-3"
        />
      )}
      <p className="mt-1 text-sm font-medium leading-relaxed">{stem || t.result.figureReview}</p>
      {!ok && pick && (
        <p className="mt-2 text-sm text-bad">{t.result.youPicked(options[pick - 1])}</p>
      )}
      {!ok && !pick && <p className="mt-2 text-sm text-bad">{t.result.blank}</p>}
      <p className="mt-2 text-sm font-medium leading-relaxed">
        {t.result.correctAnswer(options[q.answer - 1])}
      </p>
    </li>
  );
}
