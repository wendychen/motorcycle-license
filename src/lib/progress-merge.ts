/**
 * Merging two copies of progress (this device and the cloud) without losing anything.
 * Used when both changed since the last sync, e.g. practising on a phone and a laptop.
 */
import type { ProgressData } from "@/lib/progress-file";
import type { Stat } from "@/lib/types";

const hasPlan = (p: ProgressData["plan"]) =>
  !!(p.classStart || p.classEnd || p.writtenExam || p.skillExam);

/** More practice wins; on a tie, more correct answers. */
function pickStat(a: Stat | undefined, b: Stat | undefined): Stat | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a.seen !== b.seen) return a.seen > b.seen ? a : b;
  return a.right >= b.right ? a : b;
}

export function mergeProgress(local: ProgressData, remote: ProgressData): ProgressData {
  const stats: ProgressData["stats"] = {};
  for (const id of new Set(
    [...Object.keys(local.stats), ...Object.keys(remote.stats)].map(Number),
  )) {
    stats[id] = pickStat(local.stats[id], remote.stats[id])!;
  }
  const memos: ProgressData["memos"] = { ...remote.memos };
  for (const [id, memo] of Object.entries(local.memos)) if (memo) memos[Number(id)] = memo;
  const daily: ProgressData["daily"] = { ...remote.daily };
  for (const [day, n] of Object.entries(local.daily)) daily[day] = Math.max(n, daily[day] ?? 0);
  const exams = [...new Map([...remote.exams, ...local.exams].map((e) => [e.at, e])).values()]
    .sort((a, b) => b.at - a.at)
    .slice(0, 12);
  return {
    stats,
    bookmarks: { ...remote.bookmarks, ...local.bookmarks },
    memos,
    exams,
    daily,
    // The plan is a setting: this device's wins if it has one.
    plan: hasPlan(local.plan) || !hasPlan(remote.plan) ? local.plan : remote.plan,
  };
}
