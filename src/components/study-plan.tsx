import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { PlanChart, type ChartMarker } from "@/components/plan-chart";
import { useT } from "@/i18n";
import { TEXT_BANK_TOTAL } from "@/lib/bank";
import { cn } from "@/lib/cn";
import {
  actualSeries,
  forecastRounds,
  isDate,
  localToday,
  PER_DAY_MAX,
  PER_DAY_MIN,
  perDayFor,
  plannedSeries,
  ROUNDS,
  toDay,
  type StudyPlan,
} from "@/lib/plan";
import { useProgress, useProgressHydrated } from "@/lib/progress";

const DATE_KEYS = ["classStart", "classEnd", "writtenExam", "skillExam"] as const;

/** Study plan: exam dates, daily pace and a three-round forecast. Shown on the Study hub. */
export function StudyPlan() {
  const t = useT();
  const hydrated = useProgressHydrated();
  const plan = useProgress((s) => s.plan);
  const setPlan = useProgress((s) => s.setPlan);
  const stats = useProgress((s) => s.stats);
  const daily = useProgress((s) => s.daily);
  // "Today" depends on the viewer's clock, so it's only known in the browser.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localToday()), []);

  if (!hydrated || !today) return <p className="text-sm text-muted">…</p>;

  const answered = Object.values(stats).reduce((n, s) => n + s.seen, 0);
  const answeredToday = daily[today] ?? 0;
  const rounds = forecastRounds({
    answered,
    answeredToday,
    perDay: plan.perDay,
    bankSize: TEXT_BANK_TOTAL,
    today,
  });
  const exam = isDate(plan.writtenExam) ? plan.writtenExam : null;
  const examDay = exam ? toDay(exam) : null;
  const todayDay = toDay(today);

  // Suggested pace: three rounds by the day before the written exam, else two.
  let suggestion: { rounds: number; perDay: number; tooMany?: number } | null = null;
  if (exam && examDay! > todayDay) {
    const deadline = new Date(`${exam}T00:00:00`);
    deadline.setDate(deadline.getDate() - 1);
    const dl = localToday(deadline);
    const need = (r: number) =>
      perDayFor({ answered, answeredToday, target: TEXT_BANK_TOTAL * r, today, deadline: dl }) ?? 0;
    const three = need(3);
    suggestion =
      three <= PER_DAY_MAX
        ? { rounds: 3, perDay: Math.max(PER_DAY_MIN, three) }
        : {
            rounds: 2,
            perDay: Math.min(PER_DAY_MAX, Math.max(PER_DAY_MIN, need(2))),
            tooMany: three,
          };
  }

  const markers: ChartMarker[] = [];
  const exams = [
    ...(exam ? [{ day: examDay!, label: t.plan.written, short: t.plan.writtenShort }] : []),
    ...(isDate(plan.skillExam)
      ? [{ day: toDay(plan.skillExam), label: t.plan.skill, short: t.plan.skillShort }]
      : []),
  ];
  markers.push(...exams.map((e) => ({ day: e.day, label: e.short })));
  const classPeriod =
    isDate(plan.classStart) &&
    isDate(plan.classEnd) &&
    toDay(plan.classEnd) >= toDay(plan.classStart)
      ? { from: toDay(plan.classStart), to: toDay(plan.classEnd) }
      : null;
  const lastRound = toDay(rounds[ROUNDS - 1].finish);
  const endDay = Math.min(
    todayDay + 400,
    Math.max(lastRound, ...markers.map((m) => m.day), classPeriod?.to ?? 0) + 3,
  );

  return (
    <section id="plan" aria-labelledby="plan-title" className="flex scroll-mt-20 flex-col gap-4">
      <header>
        <h2 id="plan-title" className="text-lg font-semibold">
          {t.plan.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{t.plan.intro}</p>
      </header>

      <section className="rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
        <p className="text-base leading-[2.6] sm:text-lg">
          {t.plan.sentence.map((part, i) => {
            // Punctuation right after a date stays on the date's line (no orphaned "." or "。").
            const text = i > 0 ? part.replace(/^[.,。，]+/, "") : part;
            const next = t.plan.sentence[i + 1]?.match(/^[.,。，]+/)?.[0] ?? "";
            return (
              <span key={i}>
                {text}
                {i < DATE_KEYS.length && (
                  <span className="whitespace-nowrap">
                    <DateField
                      label={t.plan.dateLabels[DATE_KEYS[i]]}
                      value={plan[DATE_KEYS[i]]}
                      onChange={(v) => setPlan({ [DATE_KEYS[i]]: v } as Partial<StudyPlan>)}
                    />
                    {next}
                  </span>
                )}
              </span>
            );
          })}
        </p>
        {exams.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {exams.map((m) => (
              <li
                key={m.label}
                className="rounded-full bg-paper px-3 py-1 text-xs font-medium tabular-nums"
              >
                {t.plan.countdown(m.label, m.day - todayDay)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <section className="flex flex-col gap-4 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor="per-day" className="text-sm font-semibold">
                {t.plan.paceTitle}
              </label>
              <output
                htmlFor="per-day"
                className="font-display text-2xl font-semibold tabular-nums text-primary"
              >
                {t.plan.pace(plan.perDay)}
              </output>
            </div>
            <input
              id="per-day"
              type="range"
              min={PER_DAY_MIN}
              max={PER_DAY_MAX}
              step={5}
              value={plan.perDay}
              onChange={(e) => setPlan({ perDay: Number(e.currentTarget.value) })}
              className="mt-3 h-11 w-full accent-[var(--color-primary)]"
            />
            <div className="flex justify-between text-xs text-faint tabular-nums">
              <span>{PER_DAY_MIN}</span>
              <span>{PER_DAY_MAX}</span>
            </div>
          </div>

          <div className="rounded-lg bg-paper p-3 text-sm leading-relaxed">
            {suggestion ? (
              <>
                <p>
                  {suggestion.tooMany ? t.plan.suggestTooMany(suggestion.tooMany) + " " : ""}
                  {t.plan.suggest(suggestion.rounds, suggestion.perDay)}
                </p>
                {stepUp(suggestion.perDay) !== plan.perDay && (
                  <button
                    type="button"
                    onClick={() => setPlan({ perDay: stepUp(suggestion!.perDay) })}
                    className="mt-2 inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-surface"
                  >
                    {t.plan.use(stepUp(suggestion.perDay))}
                  </button>
                )}
              </>
            ) : (
              <p className="text-muted">{t.plan.noExam}</p>
            )}
          </div>

          <div>
            <h2 className="text-sm font-semibold">{t.plan.roundsTitle}</h2>
            <p className="mt-1 text-xs text-faint">{t.plan.roundsNote(TEXT_BANK_TOTAL)}</p>
            <ol className="mt-3 grid gap-3">
              {rounds.map((r) => {
                const prev = r.target - TEXT_BANK_TOTAL;
                const inRound = Math.min(TEXT_BANK_TOTAL, Math.max(0, answered - prev));
                const pct = Math.round((inRound / TEXT_BANK_TOTAL) * 100);
                const onTime = examDay === null ? null : toDay(r.finish) < examDay;
                return (
                  <li key={r.round}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{t.plan.roundLabel(r.round)}</span>
                      <span className="tabular-nums text-muted">
                        {inRound}/{TEXT_BANK_TOTAL}
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paper"
                      role="progressbar"
                      aria-label={t.plan.roundLabel(r.round)}
                      aria-valuemin={0}
                      aria-valuemax={TEXT_BANK_TOTAL}
                      aria-valuenow={inRound}
                    >
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                      {r.done ? t.plan.roundDone : t.plan.finishOn(r.finish, r.daysLeft)}
                      {onTime !== null && !r.done && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
                            onTime ? "bg-good-soft text-primary" : "bg-amber-soft text-ink",
                          )}
                        >
                          {onTime ? (
                            <CircleCheck className="size-3.5" aria-hidden="true" />
                          ) : (
                            <CircleAlert className="size-3.5" aria-hidden="true" />
                          )}
                          {onTime ? t.plan.beforeExam : t.plan.afterExam}
                        </span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="min-w-0 rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5">
          <h2 className="mb-3 text-sm font-semibold">{t.plan.chart.title}</h2>
          <PlanChart
            planned={plannedSeries({ answered, answeredToday, perDay: plan.perDay, today, endDay })}
            actual={actualSeries(daily, today)}
            roundTargets={rounds.map((r) => r.target)}
            classPeriod={classPeriod}
            markers={markers}
            today={todayDay}
          />
        </section>
      </div>
    </section>
  );
}

/** Round up to the slider's 5-question steps, so a suggested pace still meets its target. */
function stepUp(n: number) {
  return Math.min(PER_DAY_MAX, Math.max(PER_DAY_MIN, Math.ceil(n / 5) * 5));
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      min="2025-01-01"
      max="2030-12-31"
      onChange={(e) => onChange(e.currentTarget.value)}
      className="mx-1.5 my-1 inline-block h-11 rounded-lg bg-paper px-2 align-middle text-base font-medium text-ink ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-primary"
    />
  );
}
