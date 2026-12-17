import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n";
import { fromDay, type SeriesPoint } from "@/lib/plan";

/*
 * Cumulative answers over time: the plan (dashed) against what you've actually done
 * (solid), with round targets, the class period and exam days marked. One y-axis; the two
 * series are told apart by line style and direct labels as well as colour.
 */

const PLANNED = "#c96a1d";
const ACTUAL = "#0b7a4b";
const H = 300;
const PAD = { top: 44, right: 64, bottom: 30, left: 44 };

export type ChartMarker = { day: number; label: string };

export function PlanChart({
  planned,
  actual,
  roundTargets,
  classPeriod,
  markers,
  today,
}: {
  planned: SeriesPoint[];
  actual: SeriesPoint[];
  roundTargets: number[];
  classPeriod: { from: number; to: number } | null;
  markers: ChartMarker[];
  today: number;
}) {
  const t = useT();
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(300, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const all = [...actual, ...planned];
  const days = [
    ...all.map((p) => p.day),
    ...markers.map((m) => m.day),
    ...(classPeriod ? [classPeriod.from, classPeriod.to] : []),
    today,
  ];
  const x0 = Math.min(...days);
  const x1 = Math.max(...days, x0 + 7);
  const yMax = Math.max(...roundTargets, ...all.map((p) => p.value)) * 1.06;
  const iw = width - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (d: number) => PAD.left + ((d - x0) / (x1 - x0)) * iw;
  const y = (v: number) => PAD.top + ih - (v / yMax) * ih;
  const path = (pts: SeriesPoint[]) =>
    pts.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(p.value).toFixed(1)}`).join("");

  const fmt = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === "en" ? "en" : "zh-TW", { month: "short", day: "numeric" }),
    [locale],
  );
  const label = (d: number) => fmt.format(new Date(`${fromDay(d)}T00:00:00`));
  const ticks = useMemo(() => {
    // About one date label per 70 px, in whole weeks or months.
    const span = x1 - x0;
    const per = span / Math.max(2, Math.floor(iw / 70));
    const step = [7, 14, 30, 60, 90].find((s) => s >= per) ?? 120;
    const out: number[] = [];
    for (let d = x0; d <= x1; d += step) out.push(d);
    return out;
  }, [x0, x1, iw]);

  const at = (pts: SeriesPoint[], d: number) => pts.find((p) => p.day === d)?.value;
  const lastActual = actual.at(-1);
  const lastPlanned = planned.at(-1);

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const d = Math.round(x0 + ((e.clientX - rect.left - PAD.left) / iw) * (x1 - x0));
    setHover(d >= x0 && d <= x1 ? d : null);
  }

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <svg width="22" height="6" aria-hidden="true">
            <line x1="0" y1="3" x2="22" y2="3" stroke={ACTUAL} strokeWidth="2" />
          </svg>
          {t.plan.chart.actual}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="22" height="6" aria-hidden="true">
            <line
              x1="0"
              y1="3"
              x2="22"
              y2="3"
              stroke={PLANNED}
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </svg>
          {t.plan.chart.planned}
        </span>
        {classPeriod && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-5 rounded-sm bg-good-soft ring-1 ring-line" aria-hidden="true" />
            {t.plan.chart.classPeriod}
          </span>
        )}
      </figcaption>
      <div ref={box} className="relative w-full">
        <svg
          width={width}
          height={H}
          role="img"
          aria-label={t.plan.chart.aria}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          className="block touch-pan-y select-none"
        >
          {classPeriod && (
            <rect
              x={x(classPeriod.from)}
              y={PAD.top}
              width={Math.max(2, x(classPeriod.to + 1) - x(classPeriod.from))}
              height={ih}
              fill="var(--color-good-soft)"
            />
          )}
          {/* Round targets are the only horizontal gridlines. */}
          {roundTargets.map((v, i) => (
            <g key={v}>
              <line
                x1={PAD.left}
                x2={PAD.left + iw}
                y1={y(v)}
                y2={y(v)}
                stroke="var(--color-line)"
              />
              <text
                x={PAD.left - 6}
                y={y(v) + 4}
                textAnchor="end"
                className="fill-faint text-[10px] tabular-nums"
              >
                {v}
              </text>
              <text x={PAD.left + 4} y={y(v) - 4} className="fill-muted text-[10px]">
                {t.plan.roundLabel(i + 1)}
              </text>
            </g>
          ))}
          <line x1={PAD.left} x2={PAD.left + iw} y1={y(0)} y2={y(0)} stroke="var(--color-faint)" />
          {ticks.map((d) => (
            <text
              key={d}
              x={x(d)}
              y={H - 10}
              textAnchor="middle"
              className="fill-faint text-[10px]"
            >
              {label(d)}
            </text>
          ))}

          {markers.map((m, i) => (
            <g key={m.label}>
              <line
                x1={x(m.day)}
                x2={x(m.day)}
                y1={PAD.top - 6}
                y2={PAD.top + ih}
                stroke="var(--color-ink)"
                strokeDasharray="2 3"
              />
              <text
                x={x(m.day)}
                // Stagger labels of markers that are close together so they don't overlap.
                y={
                  PAD.top - 10 - (i > 0 && Math.abs(x(m.day) - x(markers[i - 1].day)) < 70 ? 16 : 0)
                }
                textAnchor="middle"
                className="fill-ink text-[11px] font-semibold"
              >
                {m.label}
              </text>
            </g>
          ))}
          <line
            x1={x(today)}
            x2={x(today)}
            y1={PAD.top}
            y2={PAD.top + ih}
            stroke="var(--color-faint)"
          />

          <path
            d={path(planned)}
            fill="none"
            stroke={PLANNED}
            strokeWidth="2"
            strokeDasharray="6 5"
            strokeLinejoin="round"
          />
          {actual.length > 0 && (
            <path
              d={path(actual)}
              fill="none"
              stroke={ACTUAL}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}
          {lastActual && (
            <>
              <circle
                cx={x(lastActual.day)}
                cy={y(lastActual.value)}
                r="4"
                fill={ACTUAL}
                stroke="var(--color-surface)"
                strokeWidth="2"
              />
              <text
                x={x(lastActual.day) - 8}
                y={y(lastActual.value) - 8}
                textAnchor="end"
                className="fill-ink text-[11px] font-medium tabular-nums"
              >
                {lastActual.value}
              </text>
            </>
          )}
          {lastPlanned && (
            <text
              x={x(lastPlanned.day) + 6}
              y={y(lastPlanned.value) + 4}
              className="fill-muted text-[11px]"
            >
              {t.plan.chart.planned}
            </text>
          )}

          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={PAD.top}
              y2={PAD.top + ih}
              stroke="var(--color-muted)"
            />
          )}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-lg bg-ink px-3 py-2 text-xs text-surface shadow-lg"
            style={{ left: Math.min(width - 170, Math.max(0, x(hover) + 10)) }}
          >
            <p className="font-semibold">{fromDay(hover)}</p>
            {at(actual, hover) !== undefined && (
              <p>
                {t.plan.chart.actual}: {at(actual, hover)}
              </p>
            )}
            {at(planned, hover) !== undefined && (
              <p>
                {t.plan.chart.planned}: {at(planned, hover)}
              </p>
            )}
            {markers
              .filter((m) => m.day === hover)
              .map((m) => (
                <p key={m.label}>{m.label}</p>
              ))}
          </div>
        )}
      </div>
    </figure>
  );
}
