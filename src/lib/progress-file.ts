/**
 * Progress export/import: a JSON file you can move between devices (until cloud sync).
 * Imports are validated field by field; anything malformed is rejected, not half-loaded.
 */
import { DEFAULT_PLAN, type StudyPlan } from "@/lib/plan";
import type { ExamRec, Stat } from "@/lib/types";

export const FILE_APP = "motorcycle-license";
export const FILE_VERSION = 1;

export type ProgressData = {
  stats: Record<number, Stat>;
  bookmarks: Record<number, true>;
  memos: Record<number, string>;
  exams: ExamRec[];
  daily: Record<string, number>;
  plan: StudyPlan;
};

export type ProgressFile = {
  app: typeof FILE_APP;
  version: number;
  exportedAt: string;
  data: ProgressData;
};

export function buildExport(data: ProgressData, now = new Date()): ProgressFile {
  return { app: FILE_APP, version: FILE_VERSION, exportedAt: now.toISOString(), data };
}

export function exportFilename(now = new Date()) {
  return `motorcycle-license-progress-${now.toISOString().slice(0, 10)}.json`;
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
const isId = (k: string) => /^\d+$/.test(k) && Number(k) >= 1 && Number(k) <= 2000;

export class ImportError extends Error {}

/** Parses and validates an exported file. Throws ImportError with a short reason. */
export function parseImport(text: string): ProgressData {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ImportError("not JSON");
  }
  if (!isObj(raw) || raw.app !== FILE_APP || !isObj(raw.data))
    throw new ImportError("not a progress file");
  if (typeof raw.version !== "number" || raw.version > FILE_VERSION)
    throw new ImportError("newer file version");
  return parseProgressData(raw.data);
}

/** Validates progress data (from a file or the sync server). Throws ImportError if malformed. */
export function parseProgressData(input: unknown): ProgressData {
  if (!isObj(input)) throw new ImportError("not progress data");
  const d = input;

  const stats: Record<number, Stat> = {};
  for (const [k, v] of Object.entries(isObj(d.stats) ? d.stats : {})) {
    if (!isId(k) || !isObj(v) || ![v.seen, v.right, v.wrong, v.streak].every(isCount)) {
      throw new ImportError(`bad stats for question ${k}`);
    }
    stats[Number(k)] = {
      seen: v.seen as number,
      right: v.right as number,
      wrong: v.wrong as number,
      streak: v.streak as number,
      ...(typeof v.last === "number" && v.last >= 0 ? { last: v.last } : {}),
    };
  }
  const bookmarks: Record<number, true> = {};
  for (const [k, v] of Object.entries(isObj(d.bookmarks) ? d.bookmarks : {}))
    if (isId(k) && v === true) bookmarks[Number(k)] = true;
  const memos: Record<number, string> = {};
  for (const [k, v] of Object.entries(isObj(d.memos) ? d.memos : {})) {
    if (isId(k) && typeof v === "string" && v.length) memos[Number(k)] = v.slice(0, 2000);
  }
  const exams: ExamRec[] = (Array.isArray(d.exams) ? d.exams : [])
    .filter(
      (e): e is ExamRec =>
        isObj(e) &&
        [e.at, e.score, e.correct, e.total, e.seconds].every(
          (n) => typeof n === "number" && n >= 0,
        ),
    )
    .slice(0, 12);
  const daily: Record<string, number> = {};
  for (const [k, v] of Object.entries(isObj(d.daily) ? d.daily : {})) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isCount(v)) daily[k] = v as number;
  }
  const p = isObj(d.plan) ? d.plan : {};
  const date = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  const plan: StudyPlan = {
    classStart: date(p.classStart),
    classEnd: date(p.classEnd),
    writtenExam: date(p.writtenExam),
    skillExam: date(p.skillExam),
    perDay:
      typeof p.perDay === "number" && p.perDay >= 5 && p.perDay <= 80
        ? Math.round(p.perDay)
        : DEFAULT_PLAN.perDay,
  };
  return { stats, bookmarks, memos, exams, daily, plan };
}
