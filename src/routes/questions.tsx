import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ARCHES, categoryGroups, questionsInArch, TEXT_BANK_TOTAL } from "@/lib/bank";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/questions")({
  component: QuestionsPage,
});

function QuestionsPage() {
  const stats = useProgress((state) => state.stats);
  const [query, setQuery] = useState("");
  const [selectedArch, setSelectedArch] = useState("all");
  const groups = useMemo(() => categoryGroups(), []);
  const search = query.trim().toLocaleLowerCase();
  const practiced = Object.values(stats).filter((stat) => stat.seen > 0).length;
  const totalAttempts = Object.values(stats).reduce((sum, stat) => sum + stat.seen, 0);

  const visibleArches = ARCHES.filter((arch) => selectedArch === "all" || selectedArch === arch.id);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-[0.14em] text-primary">完整題庫 · 依類別整理</p>
        <h1 className="text-balance text-3xl font-semibold">題目總覽</h1>
        <p className="text-sm leading-relaxed text-muted">
          每題都會依練習次數逐漸加深底色；練習紀錄保存在這台裝置。
        </p>
        <p className="text-sm tabular-nums text-muted">
          已練習 <span className="font-semibold text-ink">{practiced}</span> / {TEXT_BANK_TOTAL} 題
          <span className="mx-2 text-faint" aria-hidden="true">·</span>
          累計作答 {totalAttempts} 次
        </p>
      </header>

      <section className="flex flex-col gap-3" aria-label="篩選題目">
        <label htmlFor="question-search" className="sr-only">搜尋題號或題目</label>
        <input
          id="question-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜尋題號、題目或類別"
          className="h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
        />
        <div className="flex flex-wrap gap-2" aria-label="選擇題庫架構">
          <FilterButton selected={selectedArch === "all"} onClick={() => setSelectedArch("all")}>
            全部架構
          </FilterButton>
          {ARCHES.map((arch) => (
            <FilterButton
              key={arch.id}
              selected={selectedArch === arch.id}
              onClick={() => setSelectedArch(arch.id)}
            >
              架構{arch.numeral}
            </FilterButton>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="練習次數底色圖例">
          <span>練習次數</span>
          <span className="size-4 rounded bg-surface ring-1 ring-line" aria-label="尚未練習" />
          <span className="size-4 rounded bg-primary/20" aria-label="練習較少" />
          <span className="size-4 rounded bg-primary/50" aria-label="練習較多" />
          <span>越深代表練習越多</span>
        </div>
      </section>

      <div className="flex flex-col gap-6">
        {visibleArches.map((arch) => {
          const archGroups = groups.filter((group) => group.arch === arch.id);
          const archQuestions = questionsInArch(arch.id);
          const archDone = archQuestions.filter((question) => (stats[question.id]?.seen ?? 0) > 0).length;

          return (
            <section key={arch.id} aria-labelledby={`heading-${arch.id}`}>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">架構{arch.numeral} · {arch.from}–{arch.to}</p>
                  <h2 id={`heading-${arch.id}`} className="mt-1 text-lg font-semibold">{arch.title}</h2>
                </div>
                <span className="text-sm tabular-nums text-muted">{archDone}/{archQuestions.length} 已練</span>
              </div>
              <div className="flex flex-col gap-2">
                {archGroups.map((group) => {
                  const categoryQuestions = archQuestions.filter((question) => question.category === group.name);
                  const visibleQuestions = search
                    ? categoryQuestions.filter((question) => {
                        const text = `${question.id} ${question.stem} ${question.options.join(" ")} ${question.category}`.toLocaleLowerCase();
                        return text.includes(search);
                      })
                    : categoryQuestions;
                  if (!visibleQuestions.length) return null;

                  const groupDone = categoryQuestions.filter((question) => (stats[question.id]?.seen ?? 0) > 0).length;

                  return (
                    <details key={`${group.arch}-${group.name}`} className="group overflow-hidden rounded-xl bg-surface ring-1 ring-line" open={Boolean(search)}>
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 marker:hidden [&::-webkit-details-marker]:hidden">
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="font-medium">{group.name}</span>
                          <span className="text-xs text-muted">{visibleQuestions.length}{search ? ` / ${group.count}` : ""} 題 · 已練 {groupDone} 題</span>
                        </span>
                        <span aria-hidden="true" className="shrink-0 text-sm text-muted transition-transform group-open:rotate-180">⌄</span>
                      </summary>
                      <ol className="flex flex-col gap-2 border-t border-line p-3" aria-label={`${group.name}題目`}>
                        {visibleQuestions.map((question) => {
                          const seen = stats[question.id]?.seen ?? 0;
                          const depth = Math.min(seen, 9) * 6;
                          const label = question.stem || question.options[question.answer - 1];

                          return (
                            <li key={question.id}>
                              <Link
                                to="/practice"
                                search={{ mode: "one", id: question.id, n: 1, arch: "", cat: "", seed: 0 }}
                                className="question-index-row flex min-h-14 items-center justify-between gap-3 rounded-lg px-3 py-2 text-ink no-underline ring-1 ring-line/70 transition-colors hover:ring-primary/50"
                                style={{ "--practice-depth": `${depth}%` } as React.CSSProperties}
                              >
                                <span className="min-w-0 leading-relaxed">
                                  <span className="mr-2 whitespace-nowrap text-xs font-medium tabular-nums text-muted">#{question.id}</span>
                                  <span className="text-sm">{label}</span>
                                </span>
                                <span className="shrink-0 text-right text-xs tabular-nums text-muted">
                                  {seen > 0 ? `練習 ${seen} 次` : "未練習"}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ol>
                    </details>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {search && visibleArches.every((arch) =>
        !groups.some((group) => group.arch === arch.id && questionsInArch(arch.id).some((question) =>
          question.category === group.name && `${question.id} ${question.stem} ${question.options.join(" ")} ${question.category}`.toLocaleLowerCase().includes(search),
        )),
      ) && <p className="rounded-xl bg-surface p-4 text-sm text-muted ring-1 ring-line">找不到符合的題目。</p>}
    </div>
  );
}

function FilterButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex min-h-10 items-center rounded-lg px-3 text-sm transition-colors ${selected ? "bg-primary text-surface" : "bg-surface text-muted ring-1 ring-line hover:text-ink"}`}
    >
      {children}
    </button>
  );
}
