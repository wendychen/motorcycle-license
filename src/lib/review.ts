/**
 * Spaced review: a question comes back after a gap that grows with each correct answer in a
 * row (Leitner-style), and right away after a wrong one. Long-term memory, not just exam day.
 */
import type { Stat } from "@/lib/types";

/** Days until the next review, by current streak of correct answers. */
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30, 60];
const DAY = 86_400_000;

export function dueAt(stat: Stat): number {
  const days = INTERVAL_DAYS[Math.min(stat.streak, INTERVAL_DAYS.length - 1)];
  return (stat.last ?? 0) + days * DAY;
}

/** Practised before and its gap has passed (old records without a date count as due). */
export function isDue(stat: Stat | undefined, now = Date.now()): stat is Stat {
  return !!stat && stat.seen > 0 && dueAt(stat) <= now;
}

/** Due question ids, most overdue first. */
export function dueIds(stats: Record<number, Stat>, now = Date.now()): number[] {
  return Object.entries(stats)
    .filter(([, s]) => isDue(s, now))
    .sort(([, a], [, b]) => dueAt(a) - dueAt(b))
    .map(([id]) => Number(id));
}
