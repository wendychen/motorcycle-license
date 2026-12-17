import { BookOpen, Pencil, Scale, Sparkles } from "lucide-react";
import { useState } from "react";
import { useLocale, useT } from "@/i18n";
import { MOTC_RULES_URL, questionText } from "@/lib/bank";
import { askAi } from "@/lib/account";
import { saveExplanation, useExplanation } from "@/lib/explanations";
import { useProgress } from "@/lib/progress";
import { tagFor } from "@/lib/scenes";
import { useAccount } from "@/lib/sync";
import type { Question } from "@/lib/types";

/** What appears under a question once it's answered: explanation, rule note, Ask AI. */
export function QuestionExtras({ q }: { q: Question }) {
  return (
    <div className="mt-4 flex flex-col gap-3">
      <ExplanationBox q={q} />
      <RuleNote id={q.id} />
      <AskAi q={q} />
    </div>
  );
}

function ExplanationBox({ q }: { q: Question }) {
  const t = useT();
  const locale = useLocale();
  const admin = useAccount((s) => s.admin);
  const explanation = useExplanation(q.id);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ zh: "", en: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const text = explanation?.[locale] || explanation?.[locale === "en" ? "zh-TW" : "en"];
  if (!text && !admin) return null;

  if (editing) {
    return (
      <form
        className="flex flex-col gap-2 rounded-lg bg-paper p-3 ring-1 ring-line"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(false);
          try {
            await saveExplanation(q.id, { "zh-TW": draft.zh.trim(), en: draft.en.trim() });
            setEditing(false);
          } catch {
            setError(true);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="flex flex-col gap-1 text-xs font-medium">
          {t.explain.zh}
          <textarea
            value={draft.zh}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setDraft((d) => ({ ...d, zh: value }));
            }}
            rows={4}
            maxLength={4000}
            className="rounded-md bg-surface p-2 text-sm font-normal ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          {t.explain.en}
          <textarea
            value={draft.en}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setDraft((d) => ({ ...d, en: value }));
            }}
            rows={4}
            maxLength={4000}
            className="rounded-md bg-surface p-2 text-sm font-normal ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>
        {error && <p className="text-sm text-bad">{t.explain.saveError}</p>}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-sm font-medium text-surface disabled:opacity-60"
          >
            {t.explain.save}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-flex min-h-10 items-center px-3 text-sm"
          >
            {t.explain.cancel}
          </button>
        </div>
      </form>
    );
  }

  return (
    <section className="rounded-lg bg-good-soft/60 p-3 ring-1 ring-line">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <BookOpen className="size-3.5" aria-hidden="true" />
          {t.explain.title}
        </h3>
        {admin && (
          <button
            type="button"
            onClick={() => {
              setDraft({ zh: explanation?.["zh-TW"] ?? "", en: explanation?.en ?? "" });
              setEditing(true);
            }}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs text-muted hover:bg-paper hover:text-ink"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            {text ? t.explain.edit : t.explain.write}
          </button>
        )}
      </div>
      {text ? (
        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed">{text}</p>
      ) : (
        <p className="mt-1.5 text-sm text-muted">{t.explain.none}</p>
      )}
    </section>
  );
}

/** Phase 8: answers that hinge on a legal number get a pointer to the current law. */
function RuleNote({ id }: { id: number }) {
  const t = useT();
  if (!tagFor(id)?.penalty) return null;
  return (
    <p className="flex gap-2 rounded-lg bg-amber-soft/70 p-3 text-xs leading-relaxed text-ink ring-1 ring-amber/40">
      <Scale className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        {t.rule.note}{" "}
        <a
          href={MOTC_RULES_URL}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline"
        >
          {t.rule.link}
        </a>
      </span>
    </p>
  );
}

function AskAi({ q }: { q: Question }) {
  const t = useT();
  const locale = useLocale();
  const { admin, aiAvailable } = useAccount();
  const explanation = useExplanation(q.id);
  const memo = useProgress((s) => s.memos[q.id] ?? "");
  const setMemo = useProgress((s) => s.setMemo);
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState(t.ai.defaultAsk);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [inserted, setInserted] = useState(false);

  if (!admin) return null;
  if (!aiAvailable) return <p className="text-xs text-faint">{t.ai.notConfigured}</p>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInserted(false);
    const text = questionText(q, locale);
    try {
      const res = await askAi({
        data: {
          question: {
            id: q.id,
            stem: text.stem,
            options: text.options,
            answer: q.answer,
            explanation: explanation?.[locale],
          },
          ask,
          locale,
        },
      });
      if (res.ok) setAnswer(res.text);
      else setError(res.reason);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg ring-1 ring-line">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm font-medium"
      >
        <Sparkles className="size-4 text-primary" aria-hidden="true" />
        {t.ai.title}
      </button>
      {open && (
        <form onSubmit={submit} className="flex flex-col gap-2 border-t border-line p-3">
          <textarea
            value={ask}
            onChange={(e) => setAsk(e.currentTarget.value)}
            rows={2}
            maxLength={1000}
            aria-label={t.ai.title}
            className="rounded-md bg-paper p-2 text-sm ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={busy || !ask.trim()}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-ink px-3 text-sm font-medium text-surface disabled:opacity-60"
          >
            {busy ? t.ai.asking : t.ai.ask}
          </button>
          {error && <p className="text-sm text-bad">{t.ai.error(error)}</p>}
          {answer && (
            <div className="rounded-md bg-paper p-3">
              <p className="whitespace-pre-line text-sm leading-relaxed">{answer}</p>
              <button
                type="button"
                onClick={() => {
                  const next = `${memo ? `${memo}\n\n` : ""}${t.ai.memoPrefix}${answer}`.slice(
                    0,
                    2000,
                  );
                  setMemo(q.id, next);
                  setInserted(true);
                }}
                className="mt-2 inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-surface"
              >
                {inserted ? t.ai.inserted : t.ai.insert}
              </button>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
