import { createFileRoute, Link } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { QUESTION_PHOTOS } from "@/data/question-photos";
import { useLocale, useT } from "@/i18n";
import { getQuestion, practiceSearch, questionText } from "@/lib/bank";
import { useExplanation } from "@/lib/explanations";
import { needsReview, useProgress, useProgressHydrated } from "@/lib/progress";
import type { Question } from "@/lib/types";

export const Route = createFileRoute("/mistakes")({
  component: MistakesPage,
});

/** Every question whose last answer was wrong, with answer, memo and explanation: printable. */
function MistakesPage() {
  const t = useT();
  const hydrated = useProgressHydrated();
  const stats = useProgress((s) => s.stats);
  const list = Object.entries(stats)
    .filter(([, s]) => needsReview(s))
    .map(([id]) => getQuestion(Number(id)))
    .filter((q): q is Question => !!q)
    .sort((a, b) => a.id - b.id);

  if (!hydrated) return <p className="text-sm text-muted">…</p>;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t.mistakes.title}</h1>
          <p className="mt-1 text-sm text-muted">{t.mistakes.intro(list.length)}</p>
        </div>
        {list.length > 0 && (
          <div className="flex gap-2 print:hidden">
            <Link
              to="/practice"
              search={practiceSearch({ mode: "mistakes", n: 40 })}
              className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-medium no-underline ring-1 ring-line hover:bg-paper"
            >
              {t.mistakes.practise}
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-surface"
            >
              <Printer className="size-4" aria-hidden="true" />
              {t.mistakes.print}
            </button>
          </div>
        )}
      </header>
      {list.length === 0 ? (
        <p className="rounded-xl bg-surface p-5 text-sm text-muted ring-1 ring-line">
          {t.mistakes.empty}
        </p>
      ) : (
        <ol className="grid gap-3">
          {list.map((q) => (
            <MistakeItem key={q.id} q={q} />
          ))}
        </ol>
      )}
    </div>
  );
}

function MistakeItem({ q }: { q: Question }) {
  const t = useT();
  const locale = useLocale();
  const { stem, options } = questionText(q, locale);
  const memo = useProgress((s) => s.memos[q.id]);
  const stat = useProgress((s) => s.stats[q.id]);
  const explanation = useExplanation(q.id);
  const tips = (QUESTION_PHOTOS[q.id] ?? []).flatMap((p) => (p.tip ? [p.tip[locale]] : []));
  return (
    <li className="break-inside-avoid rounded-xl bg-surface p-4 ring-1 ring-line print:ring-0 print:border print:border-line">
      <p className="text-xs text-muted">
        {t.result.questionNo(q.id)}
        {stat && <span className="ml-2">{t.question.practised(stat.seen, stat.right)}</span>}
      </p>
      {q.image && (
        <img
          src={q.image}
          alt={t.question.imageAlt(q.id)}
          className="mt-2 max-h-32 w-auto rounded bg-paper object-contain p-2"
        />
      )}
      <p className="mt-1 font-medium leading-relaxed">{stem || t.result.figureReview}</p>
      <ol className="mt-2 grid gap-1 text-sm">
        {options.map((o, i) => (
          <li key={i} className={i + 1 === q.answer ? "font-semibold text-primary" : "text-muted"}>
            ({i + 1}) {o} {i + 1 === q.answer && "✓"}
          </li>
        ))}
      </ol>
      {explanation && (
        <p className="mt-2 rounded-lg bg-good-soft/60 p-2 text-sm leading-relaxed">
          <span className="font-semibold">{t.explain.title}：</span>
          {explanation[locale] || explanation["zh-TW"]}
        </p>
      )}
      {tips.map((tip) => (
        <p key={tip} className="mt-2 text-sm text-muted">
          💡 {tip}
        </p>
      ))}
      {memo && (
        <p className="mt-2 whitespace-pre-line rounded-lg bg-paper p-2 text-sm leading-relaxed">
          <span className="font-semibold">{t.question.memo}：</span>
          {memo}
        </p>
      )}
    </li>
  );
}
