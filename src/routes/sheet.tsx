import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ARCHES, numberCards, practiceSearch, topicLabel } from "@/lib/bank";

export const Route = createFileRoute("/sheet")({
  component: SheetPage,
});

function SheetPage() {
  const cards = useMemo(() => numberCards(), []);
  const [query, setQuery] = useState("");
  const q = query.trim();
  const filtered = q
    ? cards.filter((card) => {
        const blob = `${card.q.id} ${card.q.stem} ${card.q.topic} ${card.keep.join(" ")} ${card.q.options[card.q.answer - 1]}`;
        return blob.includes(q);
      })
    : cards;

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">必背數字</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          這些題的選項只差一個數字或年限。先記正解裡的數字，再回去看整題。共 {cards.length} 題。
        </p>
      </header>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜 酒、公尺、罰鍰、年"
        aria-label="搜尋數字題"
        className="h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
      />
      {ARCHES.map((arch) => {
        const rows = filtered.filter((card) => card.q.arch === arch.id);
        if (!rows.length) return null;
        const byCat = new Map<string, typeof rows>();
        for (const row of rows) {
          const list = byCat.get(row.q.topic) ?? [];
          list.push(row);
          byCat.set(row.q.topic, list);
        }
        return (
          <section key={arch.id}>
            <h2 className="text-sm font-semibold">
              架構{arch.numeral} · {arch.title}
            </h2>
            <div className="mt-2 grid gap-2">
              {[...byCat.entries()].map(([name, list]) => (
                <details key={name} className="rounded-xl bg-surface ring-1 ring-line" open={!!q}>
                  <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium">
                    {topicLabel(name)}
                    <span className="ml-2 tabular-nums text-faint">{list.length}</span>
                  </summary>
                  <ul className="grid gap-px border-t border-line bg-line">
                    {list.map((card) => (
                      <li key={card.q.id} className="bg-surface px-4 py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="font-display text-xl font-semibold text-primary">
                            {card.keep.join(" / ")}
                          </p>
                          <Link
                            to="/practice"
                            search={practiceSearch({ mode: "one", n: 1, id: card.q.id })}
                            className="shrink-0 text-xs text-muted no-underline"
                          >
                            題號 {card.q.id}
                          </Link>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">
                          {card.q.stem || card.q.options[card.q.answer - 1]}
                        </p>
                        <p className="mt-1 text-xs text-faint">不要記成 {card.decoys.join("、")}</p>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        );
      })}
      {!filtered.length && <p className="text-sm text-muted">沒有相符的數字題。</p>}
    </div>
  );
}
