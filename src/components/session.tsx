import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";
import { QuestionCard } from "@/components/question-card";
import { QuestionPhotos } from "@/components/question-photos";
import { SessionResult } from "@/components/session-result";
import { useT } from "@/i18n";
import { EXAM_SECONDS } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";
import {
  elapsedSeconds,
  initSession,
  score,
  secondsLeft,
  sessionReducer,
  unanswered,
  type SessionMode,
} from "@/lib/session";
import type { Choice, Question } from "@/lib/types";

const AUTO_ADVANCE_MS = 350;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function Session({
  questions,
  mode,
  title,
  subtitle,
  onRetake,
  onNext,
  onPrev,
}: {
  questions: Question[];
  mode: SessionMode;
  title: string;
  subtitle: string;
  onRetake?: () => void;
  /** Single-question practice: after answering, go straight to the next item instead of results. */
  onNext?: () => void;
  /** Single-question practice: the Previous button goes to the previous item. */
  onPrev?: () => void;
}) {
  const t = useT();
  const exam = mode === "exam";
  const record = useProgress((s) => s.record);
  const addExam = useProgress((s) => s.addExam);
  const [state, dispatch] = useReducer(sessionReducer, undefined, () =>
    initSession(mode, questions, Date.now()),
  );
  const [now, setNow] = useState(() => Date.now());
  const saved = useRef(false);

  const q = questions[state.index];
  const pick = state.picks[q.id];
  const revealed = !exam && pick !== undefined;
  const left = secondsLeft(state, now, EXAM_SECONDS);

  // Exam clock: recompute from the start time every tick so background-tab throttling can't drift.
  useEffect(() => {
    if (!exam || state.phase === "result") return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [exam, state.phase]);

  useEffect(() => {
    if (exam && state.phase !== "result" && left === 0) dispatch({ type: "finish", now });
  }, [exam, left, now, state.phase]);

  // Exams are scored once, at the end. Unanswered questions count as wrong.
  useEffect(() => {
    if (!exam || state.phase !== "result" || saved.current) return;
    saved.current = true;
    for (const item of questions) record(item.id, state.picks[item.id] === item.answer);
    const result = score(questions, state.picks);
    addExam({
      at: Date.now(),
      score: result.percent,
      correct: result.correct,
      total: result.total,
      seconds: elapsedSeconds(state, Date.now(), EXAM_SECONDS),
    });
  }, [exam, state, questions, record, addExam]);

  const advanceTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  function choose(choice: Choice) {
    // Practice records the first pick only; it is final once the answer is shown.
    if (!exam && state.picks[q.id] === undefined && state.phase === "run") {
      record(q.id, choice === q.answer);
    }
    dispatch({ type: "choose", choice });
    if (exam && state.phase === "run" && state.index < questions.length - 1) {
      const from = state.index;
      window.clearTimeout(advanceTimer.current);
      // Short pause so the selection is visible before the next question appears.
      advanceTimer.current = window.setTimeout(
        () => dispatch({ type: "advanceFrom", from }),
        AUTO_ADVANCE_MS,
      );
    }
  }

  const chooseRef = useRef(choose);
  chooseRef.current = choose;
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target;
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (target instanceof HTMLElement &&
          (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)))
      ) {
        return;
      }
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        chooseRef.current(Number(e.key) as Choice);
      } else if (e.key === "ArrowRight") {
        dispatch({ type: "step", delta: 1 });
      } else if (e.key === "ArrowLeft") {
        dispatch({ type: "step", delta: -1 });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (state.phase === "result") {
    return (
      <SessionResult
        questions={questions}
        picks={state.picks}
        exam={exam}
        seconds={elapsedSeconds(state, now, exam ? EXAM_SECONDS : undefined)}
        onRetake={onRetake}
      />
    );
  }

  const answered = questions.length - unanswered(state);
  const last = state.index === questions.length - 1;

  // Wide screens: question on the left, timer/progress and the exam question grid in a sticky
  // sidebar. Phones and tablets stack the sidebar above the question.
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-8">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:order-2">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-primary">{title}</p>
            <h1 className="text-lg font-semibold">{subtitle}</h1>
          </div>
          {exam ? (
            <p
              className={cn(
                "font-display text-2xl font-semibold tabular-nums",
                left < 60 ? "text-bad" : left < 300 ? "text-amber" : "text-ink",
              )}
              role="timer"
              aria-label={t.session.timeLeft(Math.floor(left / 60), left % 60)}
            >
              {pad(Math.floor(left / 60))}:{pad(left % 60)}
            </p>
          ) : questions.length > 1 ? (
            <p className="text-sm tabular-nums text-muted">
              {state.index + 1} / {questions.length}
            </p>
          ) : null}
        </div>

        {!exam && questions.length > 1 && (
          <div
            className="h-1.5 overflow-hidden rounded-full bg-paper"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={state.index + 1}
          >
            <div
              className="h-full bg-primary transition-[width]"
              style={{ width: `${((state.index + 1) / questions.length) * 100}%` }}
            />
          </div>
        )}

        {exam && (
          <nav
            className="grid grid-cols-7 gap-1.5 sm:grid-cols-10 lg:grid-cols-7"
            aria-label={t.session.questionNav}
          >
            {questions.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => dispatch({ type: "goto", index: i })}
                aria-current={i === state.index ? "step" : undefined}
                aria-label={t.session.navItem(
                  i + 1,
                  !!state.picks[item.id],
                  !!state.flags[item.id],
                )}
                className={cn(
                  "relative h-9 rounded-md text-sm tabular-nums",
                  i === state.index && "ring-2 ring-primary",
                  state.picks[item.id] ? "bg-primary text-surface" : "bg-paper text-ink",
                )}
              >
                {i + 1}
                {state.flags[item.id] && (
                  <span className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-amber" />
                )}
              </button>
            ))}
          </nav>
        )}

        <p className="hidden text-xs text-faint lg:block">{t.session.keyboardHint}</p>
        {/* Practice only: the mock exam stays as plain as the real test. */}
        {!exam && (
          <div className="hidden lg:block">
            <QuestionPhotos id={q.id} revealed={revealed} />
          </div>
        )}
      </aside>
      <div className="flex min-w-0 flex-col gap-4 lg:order-1">
        <QuestionCard
          key={q.id}
          q={q}
          pick={pick}
          revealed={revealed}
          flagged={!!state.flags[q.id]}
          onChoose={choose}
          onToggleFlag={exam ? () => dispatch({ type: "toggleFlag" }) : undefined}
        />
        {!exam && (
          <div className="order-last lg:hidden">
            <QuestionPhotos id={q.id} revealed={revealed} />
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              state.index === 0 && onPrev ? onPrev() : dispatch({ type: "step", delta: -1 })
            }
            disabled={state.index === 0 && !onPrev}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm text-muted disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {t.session.prev}
          </button>
          {exam ? (
            <button
              type="button"
              onClick={() => dispatch({ type: "submit", now: Date.now() })}
              className="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-surface"
            >
              {t.session.submit(answered, questions.length)}
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                last && onNext
                  ? onNext()
                  : last
                    ? dispatch({ type: "finish", now: Date.now() })
                    : dispatch({ type: "step", delta: 1 })
              }
              disabled={!revealed}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-primary px-4 text-sm font-medium text-surface disabled:opacity-40"
            >
              {last && !onNext ? t.session.finish : t.session.next}
              {(!last || onNext) && <ChevronRight className="size-4" aria-hidden="true" />}
            </button>
          )}
        </div>

        {state.phase === "confirm" && (
          <div
            className="rounded-xl bg-amber-soft p-4 ring-1 ring-amber"
            role="alertdialog"
            aria-label={t.session.confirmLabel}
          >
            <p className="text-sm font-medium">
              {t.session.unansweredWarn(questions.length - answered)}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => dispatch({ type: "finish", now: Date.now() })}
                className="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-surface"
              >
                {t.session.submitAnyway}
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: "cancelSubmit" })}
                className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm"
              >
                {t.session.keepGoing}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
