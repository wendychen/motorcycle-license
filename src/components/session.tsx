import { Link } from "@tanstack/react-router";
import { Bookmark, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ARCHES, BANK_SOURCE_URL, EXAM_SECONDS } from "@/lib/bank";
import { cn } from "@/lib/cn";
import { explain } from "@/lib/explain";
import { useProgress } from "@/lib/progress";
import type { Question } from "@/lib/types";

type Mode = "practice" | "exam";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function Session({
  questions,
  mode,
  title,
  subtitle,
  onRetake,
}: {
  questions: Question[];
  mode: Mode;
  title: string;
  subtitle: string;
  onRetake?: () => void;
}) {
  const exam = mode === "exam";
  const record = useProgress((s) => s.record);
  const addExam = useProgress((s) => s.addExam);
  const bookmarks = useProgress((s) => s.bookmarks);
  const memos = useProgress((s) => s.memos);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);
  const setMemo = useProgress((s) => s.setMemo);

  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Record<number, 1 | 2 | 3>>({});
  const [flags, setFlags] = useState<Record<number, true>>({});
  const [phase, setPhase] = useState<"run" | "confirm" | "result">("run");
  const [left, setLeft] = useState(EXAM_SECONDS);
  const started = useRef(Date.now());
  const saved = useRef(false);
  const logged = useRef(new Set<number>());

  const q = questions[index];
  const memo = memos[q.id] ?? "";
  const revealed = !exam && picks[q.id] !== undefined;
  const note = explain(q);

  useEffect(() => {
    if (!exam || phase !== "run") return;
    const timer = window.setInterval(() => {
      setLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [exam, phase]);

  useEffect(() => {
    if (exam && phase === "run" && left === 0) setPhase("result");
  }, [exam, left, phase]);

  useEffect(() => {
    if (phase !== "result" || !exam || saved.current) return;
    saved.current = true;
    let correct = 0;
    for (const item of questions) {
      const ok = picks[item.id] === item.answer;
      if (ok) correct += 1;
      record(item.id, ok);
    }
    const seconds = Math.min(EXAM_SECONDS, Math.round((Date.now() - started.current) / 1000));
    addExam({
      at: Date.now(),
      score: Math.round((correct / questions.length) * 100),
      correct,
      total: questions.length,
      seconds,
    });
  }, [phase, exam, questions, picks, record, addExam]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      if (phase !== "run") return;
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        choose(Number(e.key) as 1 | 2 | 3);
      } else if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" && exam) {
        const unanswered = questions.filter((item) => picks[item.id] === undefined).length;
        setPhase(unanswered ? "confirm" : "result");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function choose(choice: 1 | 2 | 3) {
    if (!exam && picks[q.id] !== undefined) return;
    setPicks((prev) => ({ ...prev, [q.id]: choice }));
    if (!exam && !logged.current.has(q.id)) {
      logged.current.add(q.id);
      record(q.id, choice === q.answer);
    }
  }

  function submit() {
    const unanswered = questions.filter((item) => picks[item.id] === undefined).length;
    setPhase(unanswered ? "confirm" : "result");
  }

  if (phase === "result") {
    return (
      <Result
        questions={questions}
        picks={picks}
        exam={exam}
        seconds={exam ? EXAM_SECONDS - left : Math.round((Date.now() - started.current) / 1000)}
        onRetake={onRetake}
      />
    );
  }

  const arch = ARCHES.find((a) => a.id === q.arch);
  const answered = Object.keys(picks).length;
  const mins = Math.floor(left / 60);
  const secs = left % 60;

  return (
    <div className="flex flex-col gap-4">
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
            aria-live="polite"
          >
            {pad(mins)}:{pad(secs)}
          </p>
        ) : (
          <p className="text-sm tabular-nums text-muted">
            {index + 1} / {questions.length}
          </p>
        )}
      </div>

      {exam && (
        <div className="grid grid-cols-10 gap-1.5" aria-label="題號">
          {questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "relative h-9 rounded-md text-sm tabular-nums",
                i === index && "ring-2 ring-primary",
                picks[item.id] ? "bg-primary text-surface" : "bg-paper text-ink",
              )}
            >
              {i + 1}
              {flags[item.id] && (
                <span className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-amber" />
              )}
            </button>
          ))}
        </div>
      )}

      <article className="rounded-xl bg-surface p-4 shadow-sm ring-1 ring-line sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs text-muted">
            官方題號 {q.id}
            <span className="px-1.5 text-faint">/</span>
            {arch?.title} · {q.category}
          </p>
          <div className="flex shrink-0 gap-1">
            {exam && (
              <button
                type="button"
                aria-pressed={!!flags[q.id]}
                onClick={() =>
                  setFlags((prev) => {
                    const next = { ...prev };
                    if (next[q.id]) delete next[q.id];
                    else next[q.id] = true;
                    return next;
                  })
                }
                className={cn(
                  "grid size-11 place-items-center rounded-lg",
                  flags[q.id] ? "bg-amber-soft text-ink" : "text-muted hover:bg-paper",
                )}
              >
                <Flag className="size-4" aria-hidden="true" />
                <span className="sr-only">標記稍後再看</span>
              </button>
            )}
            <button
              type="button"
              aria-pressed={!!bookmarks[q.id]}
              onClick={() => toggleBookmark(q.id)}
              className={cn(
                "grid size-11 place-items-center rounded-lg",
                bookmarks[q.id] ? "bg-good-soft text-primary" : "text-muted hover:bg-paper",
              )}
            >
              <Bookmark className="size-4" aria-hidden="true" />
              <span className="sr-only">收藏這題</span>
            </button>
          </div>
        </div>

        {q.image && (
          <img
            src={q.image}
            alt="機車題庫題目圖示，請依官方 PDF 判讀"
            className="mx-auto mt-3 max-h-52 w-auto rounded-lg bg-paper object-contain p-3"
          />
        )}

        <h2 className="mt-4 text-lg font-semibold leading-relaxed">
          {q.stem || "本題需參照官方題庫圖示作答。"}
        </h2>
        {!q.stem && (
          <a
            href={BANK_SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
          >
            開啟官方 PDF 對照題號 {q.id} 的圖示
          </a>
        )}

        <div className="mt-4 grid gap-2" role="group" aria-label="選項">
          {q.options.map((option, i) => {
            const choice = (i + 1) as 1 | 2 | 3;
            const picked = picks[q.id] === choice;
            const show = revealed;
            const correct = choice === q.answer;
            return (
              <button
                key={choice}
                type="button"
                disabled={revealed}
                onClick={() => choose(choice)}
                className={cn(
                  "flex min-h-14 items-start gap-3 rounded-lg px-3 py-3 text-left ring-1 transition-colors",
                  !show && picked && "bg-good-soft ring-primary",
                  !show && !picked && "bg-surface ring-line hover:bg-paper",
                  show && correct && "bg-good-soft ring-primary",
                  show && picked && !correct && "bg-bad-soft ring-bad",
                  show && !picked && !correct && "bg-surface ring-line opacity-70",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-semibold",
                    show && correct
                      ? "bg-primary text-surface"
                      : show && picked && !correct
                        ? "bg-bad text-surface"
                        : "bg-paper text-ink",
                  )}
                >
                  {choice}
                </span>
                <span className="pt-1 text-sm leading-relaxed">{option}</span>
              </button>
            );
          })}
        </div>

        {revealed && (
          <div className="mt-4 rounded-lg bg-paper px-4 py-3">
            <p className="text-xs font-semibold text-primary">
              {picks[q.id] === q.answer ? "答對" : "這題記下來"}
              {note.hard ? " · 易錯" : ""}
            </p>
            <p className="mt-1 text-sm font-medium leading-relaxed">{note.lead}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{note.why}</p>
            {note.remember && (
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink">{note.remember}</p>
            )}
          </div>
        )}

        <div className="mt-4 rounded-lg border border-line bg-surface p-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor={`memo-${q.id}`} className="text-sm font-medium">
              個人備忘
            </label>
            <span id={`memo-help-${q.id}`} className="text-xs text-muted">
              自動儲存於這台裝置
            </span>
          </div>
          <textarea
            id={`memo-${q.id}`}
            aria-describedby={`memo-help-${q.id}`}
            value={memo}
            maxLength={2000}
            rows={3}
            onChange={(event) => setMemo(q.id, event.currentTarget.value)}
            placeholder="記下這題的重點或容易混淆的地方…"
            className="w-full resize-y rounded-md bg-paper p-3 text-sm leading-relaxed text-ink ring-1 ring-line placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <p className="mt-1 text-right text-xs text-muted">{memo.length}/2000</p>
        </div>
      </article>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm text-muted disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          上一題
        </button>
        {exam ? (
          <button
            type="button"
            onClick={submit}
            className="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-surface"
          >
            交卷 · 已答 {answered}/{questions.length}
          </button>
        ) : index < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setIndex((i) => i + 1)}
            disabled={!revealed}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-primary px-4 text-sm font-medium text-surface disabled:opacity-40"
          >
            下一題
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPhase("result")}
            disabled={!revealed}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface disabled:opacity-40"
          >
            看這輪結果
          </button>
        )}
      </div>

      <p className="text-center text-xs text-faint">鍵盤 1、2、3 作答，左右方向鍵換題。</p>

      {phase === "confirm" && (
        <div className="rounded-xl bg-amber-soft p-4 ring-1 ring-amber">
          <p className="text-sm font-medium">
            還有 {questions.length - answered} 題空白。空白依錯誤計分。
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setPhase("result")}
              className="inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-surface"
            >
              仍要交卷
            </button>
            <button
              type="button"
              onClick={() => setPhase("run")}
              className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm"
            >
              回去作答
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Result({
  questions,
  picks,
  exam,
  seconds,
  onRetake,
}: {
  questions: Question[];
  picks: Record<number, 1 | 2 | 3>;
  exam: boolean;
  seconds: number;
  onRetake?: () => void;
}) {
  const correct = questions.filter((q) => picks[q.id] === q.answer).length;
  const score = Math.round((correct / questions.length) * 100);
  const misses = questions.filter((q) => picks[q.id] !== q.answer);
  const [open, setOpen] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-xl bg-ink px-5 py-6 text-surface">
        <p className="text-xs tracking-wide text-surface/70">{exam ? "文字題練習結果" : "這一輪"}</p>
        <p className="mt-2 font-display text-6xl font-semibold tabular-nums leading-none">
          {exam ? score : correct}
          <span className="ml-2 font-sans text-lg font-medium text-surface/70">
            {exam ? "% 正確率" : ` / ${questions.length}`}
          </span>
        </p>
        <p className="mt-3 text-sm text-surface/80">
          {exam
            ? `答對 ${correct}/${questions.length} 題。這是文字題練習正確率；本站不含正式考試的危險感知與情境題。`
            : `答對 ${correct} 題。錯的留在錯題本，下一輪會先出現。`}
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
            search={{ mode: "traps", n: 20, arch: "", cat: "", id: 0, seed: Date.now() }}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline"
          >
            再練一輪易錯
          </Link>
        )}
        <Link
          to="/practice"
          search={{ mode: "mistakes", n: 20, arch: "", cat: "", id: 0, seed: 0 }}
          className="inline-flex min-h-11 items-center rounded-lg bg-surface px-4 text-sm font-medium text-ink no-underline ring-1 ring-line"
        >
          只複習錯題
        </Link>
      </div>

      <section>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-sm font-semibold"
        >
          {open ? "收合" : "展開"}解析 · {misses.length ? `${misses.length} 題需複習` : "全對"}
        </button>
        {open && (
          <ol className="mt-3 grid gap-3">
            {(misses.length ? misses : questions).map((item) => {
              const note = explain(item);
              const pick = picks[item.id];
              const ok = pick === item.answer;
              return (
                <li key={item.id} className="rounded-xl bg-surface p-4 ring-1 ring-line">
                  <p className="text-xs text-muted">
                    題號 {item.id}
                    <span className="px-1.5">{ok ? "答對" : "答錯"}</span>
                    {note.hard ? "易錯" : ""}
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed">
                    {item.stem || "圖示題（請對照官方 PDF）"}
                  </p>
                  {!ok && pick && (
                    <p className="mt-2 text-sm text-bad">你選了：{item.options[pick - 1]}</p>
                  )}
                  {!ok && !pick && <p className="mt-2 text-sm text-bad">這題空白。</p>}
                  <p className="mt-2 text-sm leading-relaxed">{note.lead}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{note.why}</p>
                  {note.remember && <p className="mt-2 text-sm font-medium">{note.remember}</p>}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
