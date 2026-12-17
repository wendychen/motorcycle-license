import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useLocale, useT } from "@/i18n";
import {
  ARCHES,
  TEXT_BANK_TOTAL,
  bankPdfUrl,
  MOTC_RULES_URL,
  OFFICIAL_EXAM_URL,
  practiceSearch,
  topicGroups,
  hardSummary,
  questionsInArch,
  questionText,
  searchQuestions,
} from "@/lib/bank";
import { needsReview, useProgress } from "@/lib/progress";
import type { PracticeSearch } from "@/lib/types";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const t = useT();
  const locale = useLocale();
  const stats = useProgress((s) => s.stats);
  const exams = useProgress((s) => s.exams);
  const reset = useProgress((s) => s.reset);
  const [query, setQuery] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const groups = useMemo(() => topicGroups(), []);
  const hits = useMemo(() => searchQuestions(query, locale), [query, locale]);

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
          alt={t.home.heroAlt}
          className="absolute inset-0 -z-20 size-full object-cover object-[62%_center]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-r from-ink/95 via-ink/75 to-ink/20"
        />
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.16em] text-surface/75">{t.home.eyebrow}</p>
          <h1 className="mt-3 text-balance text-3xl font-semibold leading-tight sm:text-4xl">
            {t.home.titleLine1}
            <br className="hidden sm:block" /> {t.home.titleLine2}
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-surface/85">{t.home.intro}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/practice"
              search={practiceSearch({ mode: "traps", n: 15 })}
              className="inline-flex min-h-12 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface no-underline transition-colors hover:bg-primary-2"
            >
              {t.home.ctaTraps}
            </Link>
            <Link
              to="/exam"
              className="inline-flex min-h-12 items-center rounded-lg border border-surface/50 bg-surface/10 px-4 text-sm font-semibold text-surface no-underline backdrop-blur-sm transition-colors hover:bg-surface/20"
            >
              {t.home.ctaExam}
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t.home.stats.seen} value={String(seen)} hint={`/ ${TEXT_BANK_TOTAL}`} />
        <Stat
          label={t.home.stats.accuracy}
          value={attempts ? `${accuracy}%` : "—"}
          hint={attempts ? t.home.stats.attempts(attempts) : t.home.stats.notStarted}
        />
        <Stat label={t.home.stats.review} value={String(review)} hint={t.home.stats.reviewHint} />
        <Stat
          label={t.home.stats.best}
          value={exams.length ? `${best}%` : "—"}
          hint={exams.length ? t.home.stats.bestHint : t.home.stats.notPracticed}
        />
      </section>

      {hardSeen.attempts > 0 && (
        <p className="text-sm text-muted">{t.home.hardRate(hardSeen.rate)}</p>
      )}

      <section>
        <h2 className="text-sm font-semibold">{t.home.archesHeading}</h2>
        <ol className="mt-3 grid gap-3">
          {ARCHES.map((arch) => {
            const list = questionsInArch(arch.id);
            const done = list.filter((q) => (stats[q.id]?.seen ?? 0) > 0).length;
            const topics = groups.filter((g) => g.arch === arch.id);
            const copy = t.arches[arch.id];
            return (
              <li key={arch.id} className="rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">
                      {t.home.archMeta(copy.numeral, arch.from, arch.to, arch.examShare)}
                    </p>
                    <h3 className="mt-1 font-semibold">{copy.title}</h3>
                    <p className="mt-1 text-sm text-muted">{copy.blurb}</p>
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
                    {t.home.draw20}
                  </Link>
                  {topics.map((topic) => (
                    <Link
                      key={topic.id}
                      to="/practice"
                      search={practiceSearch({ mode: "topic", topic: topic.id, n: 15 })}
                      className="inline-flex min-h-10 items-center rounded-lg bg-paper px-3 text-xs text-ink no-underline"
                    >
                      {t.topics[topic.id].short}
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
          title={t.home.tools.mistakes}
          body={t.home.tools.mistakesBody(review)}
        />
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "signs", n: 15 })}
          title={t.home.tools.signs}
          body={t.home.tools.signsBody}
        />
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "unseen", n: 15 })}
          title={t.home.tools.unseen}
          body={t.home.tools.unseenBody}
        />
        <Tool to="/sheet" title={t.home.tools.sheet} body={t.home.tools.sheetBody} />
        <Tool to="/hazard" title={t.home.tools.hazard} body={t.home.tools.hazardBody} />
        <Tool
          to="/practice"
          search={practiceSearch({ mode: "bookmarks", n: 20 })}
          title={t.home.tools.bookmarks}
          body={t.home.tools.bookmarksBody}
        />
      </section>

      <section>
        <label htmlFor="q" className="text-sm font-semibold">
          {t.home.searchLabel}
        </label>
        <input
          id="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.home.searchPlaceholder}
          className="mt-2 h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
        />
        {query.trim() && (
          <ul className="mt-2 grid gap-2">
            {hits.length === 0 && <li className="text-sm text-muted">{t.home.noMatch}</li>}
            {hits.map((q) => {
              const text = questionText(q, locale);
              return (
                <li key={q.id}>
                  <Link
                    to="/practice"
                    search={practiceSearch({ mode: "one", id: q.id, n: 1 })}
                    className="block rounded-lg bg-surface px-3 py-3 text-sm no-underline ring-1 ring-line"
                  >
                    <span className="text-xs text-muted">{t.result.questionNo(q.id)}</span>
                    <span className="mt-0.5 block leading-relaxed">
                      {text.stem || text.options[q.answer - 1]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <footer className="border-t border-line pt-4 text-xs leading-relaxed text-faint">
        {t.home.footer}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          <a
            href={bankPdfUrl(locale)}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 text-primary underline"
          >
            {t.home.links.bankPdf}
          </a>
          <a
            href={MOTC_RULES_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 text-primary underline"
          >
            {t.home.links.rules}
          </a>
          <a
            href={OFFICIAL_EXAM_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-10 text-primary underline"
          >
            {t.home.links.officialExam}
          </a>
        </div>
        <div className="mt-3">
          {confirmReset ? (
            <span className="flex flex-wrap items-center gap-2">
              <span>{t.home.reset.ask}</span>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setConfirmReset(false);
                }}
                className="min-h-10 text-bad"
              >
                {t.home.reset.confirm}
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="min-h-10">
                {t.home.reset.cancel}
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="min-h-10">
              {t.home.reset.button}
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
