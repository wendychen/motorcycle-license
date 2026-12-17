import { Bookmark, Flag } from "lucide-react";
import { QuestionExtras } from "@/components/question-extras";
import { useLocale, useT } from "@/i18n";
import { bankPdfUrl, questionText } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";
import type { Choice, Question } from "@/lib/types";

export function QuestionCard({
  q,
  pick,
  revealed,
  flagged,
  onChoose,
  onToggleFlag,
}: {
  q: Question;
  pick: Choice | undefined;
  /** Practice shows right/wrong as soon as a choice is made; the exam never does. */
  revealed: boolean;
  /** Only passed in exam mode, where questions can be flagged for later. */
  flagged?: boolean;
  onChoose: (choice: Choice) => void;
  onToggleFlag?: () => void;
}) {
  const bookmarked = useProgress((s) => !!s.bookmarks[q.id]);
  const stat = useProgress((s) => s.stats[q.id]);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);
  const t = useT();
  const locale = useLocale();
  const { stem, options } = questionText(q, locale);

  return (
    <article className="rounded-xl bg-surface p-4 shadow-sm ring-1 ring-line sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-muted">
          {t.question.officialNo(q.id)}
          <span className="px-1.5 text-faint">/</span>
          {t.arches[q.arch].title} · {t.topics[q.topic].short}
          {stat && stat.seen > 0 && (
            <span className="mt-0.5 block text-faint">
              {t.question.practised(stat.seen, stat.right)}
            </span>
          )}
        </p>
        <div className="flex shrink-0 gap-1">
          {onToggleFlag && (
            <IconToggle on={!!flagged} onClick={onToggleFlag} label={t.question.flag} tone="amber">
              <Flag className="size-4" aria-hidden="true" />
            </IconToggle>
          )}
          <IconToggle
            on={bookmarked}
            onClick={() => toggleBookmark(q.id)}
            label={t.question.bookmark}
            tone="good"
          >
            <Bookmark className="size-4" aria-hidden="true" />
          </IconToggle>
        </div>
      </div>

      {q.image && (
        <img
          src={q.image}
          alt={t.question.imageAlt(q.id)}
          className="mx-auto mt-3 max-h-52 w-auto rounded-lg bg-paper object-contain p-3"
        />
      )}

      <h2 className="mt-4 text-lg font-semibold leading-relaxed">
        {stem || t.question.figurePrompt}
      </h2>
      {!stem && (
        <a
          href={bankPdfUrl(locale)}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
        >
          {t.question.viewPdf(q.id)}
        </a>
      )}

      <div className="mt-4 grid gap-2" role="group" aria-label={t.question.options}>
        {options.map((option, i) => {
          const choice = (i + 1) as Choice;
          return (
            <OptionButton
              key={choice}
              choice={choice}
              text={option}
              picked={pick === choice}
              correct={choice === q.answer}
              revealed={revealed}
              onClick={() => onChoose(choice)}
            />
          );
        })}
      </div>

      {/* Right/wrong is shown by the option colours; this announces it to screen readers. */}
      <p className="sr-only" aria-live="polite">
        {revealed ? (pick === q.answer ? t.question.correct : t.question.incorrect) : ""}
      </p>

      {revealed && <QuestionExtras q={q} />}

      <MemoBox id={q.id} />
    </article>
  );
}

function OptionButton({
  choice,
  text,
  picked,
  correct,
  revealed,
  onClick,
}: {
  choice: Choice;
  text: string;
  picked: boolean;
  correct: boolean;
  revealed: boolean;
  onClick: () => void;
}) {
  const wrongPick = revealed && picked && !correct;
  return (
    <button
      type="button"
      disabled={revealed}
      aria-pressed={picked}
      onClick={onClick}
      className={cn(
        "flex min-h-14 items-start gap-3 rounded-lg px-3 py-3 text-left ring-1 transition-colors",
        !revealed && picked && "bg-good-soft ring-primary",
        !revealed && !picked && "bg-surface ring-line hover:bg-paper",
        revealed && correct && "bg-good-soft ring-primary",
        wrongPick && "bg-bad-soft ring-bad",
        revealed && !picked && !correct && "bg-surface ring-line opacity-70",
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-semibold",
          revealed && correct
            ? "bg-primary text-surface"
            : wrongPick
              ? "bg-bad text-surface"
              : "bg-paper text-ink",
        )}
      >
        {choice}
      </span>
      <span className="pt-1 text-sm leading-relaxed">{text}</span>
    </button>
  );
}

function IconToggle({
  on,
  onClick,
  label,
  tone,
  children,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  tone: "amber" | "good";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid size-11 place-items-center rounded-lg",
        on
          ? tone === "amber"
            ? "bg-amber-soft text-ink"
            : "bg-good-soft text-primary"
          : "text-muted hover:bg-paper",
      )}
    >
      {children}
    </button>
  );
}

function MemoBox({ id }: { id: number }) {
  const t = useT();
  const memo = useProgress((s) => s.memos[id] ?? "");
  const setMemo = useProgress((s) => s.setMemo);
  return (
    <div className="mt-4 rounded-lg border border-line bg-surface p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={`memo-${id}`} className="text-sm font-medium">
          {t.question.memo}
        </label>
        <span id={`memo-help-${id}`} className="text-xs text-muted">
          {t.question.memoHelp}
        </span>
      </div>
      <textarea
        id={`memo-${id}`}
        aria-describedby={`memo-help-${id}`}
        value={memo}
        maxLength={2000}
        rows={3}
        onChange={(event) => setMemo(id, event.currentTarget.value)}
        placeholder={t.question.memoPlaceholder}
        className="w-full resize-y rounded-md bg-paper p-3 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <p className="mt-1 text-right text-xs text-muted">{memo.length}/2000</p>
    </div>
  );
}
