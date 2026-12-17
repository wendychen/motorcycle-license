import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useLocale, useT } from "@/i18n";
import { ARCHES, numberCards, practiceSearch, type NumberCard } from "@/lib/bank";
import type { TopicId } from "@/lib/types";

export const Route = createFileRoute("/sheet")({
  component: SheetPage,
});

function SheetPage() {
  const t = useT();
  const locale = useLocale();
  const cards = useMemo(() => numberCards(locale), [locale]);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = q
    ? cards.filter((card) => {
        const blob = `${card.q.id} ${card.text.stem} ${t.topics[card.q.topic].full} ${card.keep.join(" ")} ${card.text.options[card.q.answer - 1]}`;
        return blob.toLowerCase().includes(q);
      })
    : cards;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">{t.sheet.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.sheet.intro(cards.length)}</p>
      </header>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.sheet.placeholder}
        aria-label={t.sheet.searchLabel}
        className="h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
      />
      {ARCHES.map((arch) => {
        const rows = filtered.filter((card) => card.q.arch === arch.id);
        if (!rows.length) return null;
        const byTopic = new Map<TopicId, NumberCard[]>();
        for (const row of rows) {
          const list = byTopic.get(row.q.topic) ?? [];
          list.push(row);
          byTopic.set(row.q.topic, list);
        }
        return (
          <section key={arch.id}>
            <h2 className="text-sm font-semibold">
              {t.sheet.archHeading(t.arches[arch.id].numeral, t.arches[arch.id].title)}
            </h2>
            <div className="mt-2 grid gap-2">
              {[...byTopic.entries()].map(([topic, list]) => (
                <details key={topic} className="rounded-xl bg-surface ring-1 ring-line" open={!!q}>
                  <summary className="min-h-11 cursor-pointer list-none px-4 py-3 text-sm font-medium">
                    {t.topics[topic].short}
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
                            className="inline-flex min-h-11 shrink-0 items-center text-xs text-muted no-underline"
                          >
                            {t.sheet.questionNo(card.q.id)}
                          </Link>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">
                          {card.text.stem || card.text.options[card.q.answer - 1]}
                        </p>
                        <p className="mt-1 text-xs text-faint">
                          {t.sheet.dontConfuse(card.decoys)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        );
      })}
      {!filtered.length && <p className="text-sm text-muted">{t.sheet.noMatch}</p>}
    </div>
  );
}
