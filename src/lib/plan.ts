/**
 * Study-plan simulation. Dates are local calendar days written "YYYY-MM-DD" and handled as
 * whole day numbers, so time zones and daylight saving can't shift them.
 *
 * One round = answering as many questions as the bank holds (808), so round 2 finishes
 * after 1,616 answers in total, and so on. Re-answering a question counts too: that's how
 * repeated practice works.
 */

export const ROUNDS = 3;

export type StudyPlan = {
  classStart: string;
  classEnd: string;
  writtenExam: string;
  skillExam: string;
  /** Questions to practise per day. */
  perDay: number;
};

export const DEFAULT_PLAN: StudyPlan = {
  classStart: "",
  classEnd: "",
  writtenExam: "",
  skillExam: "",
  perDay: 30,
};

export const PER_DAY_MIN = 5;
export const PER_DAY_MAX = 80;

const DAY_MS = 86_400_000;

export function toDay(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function fromDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toDay(value));
}

/** Today's local calendar date as "YYYY-MM-DD". */
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export type RoundForecast = {
  round: number;
  /** Total answers needed to complete this round. */
  target: number;
  /** Day the round is finished, practising `perDay` from today (today counts). */
  finish: string;
  daysLeft: number;
  done: boolean;
};

/**
 * When each round finishes if you practise `perDay` questions a day starting today.
 * `answered` is everything answered so far, including today.
 */
export function forecastRounds(args: {
  answered: number;
  answeredToday: number;
  perDay: number;
  bankSize: number;
  today: string;
  rounds?: number;
}): RoundForecast[] {
  const { answered, answeredToday, perDay, bankSize, today, rounds = ROUNDS } = args;
  const t = toDay(today);
  // Today's quota counts what's already been done today.
  const beforeToday = answered - answeredToday;
  return Array.from({ length: rounds }, (_, i) => {
    const target = bankSize * (i + 1);
    if (answered >= target) return { round: i + 1, target, finish: today, daysLeft: 0, done: true };
    const remaining = target - beforeToday;
    const days = Math.max(1, Math.ceil(remaining / perDay));
    return { round: i + 1, target, finish: fromDay(t + days - 1), daysLeft: days - 1, done: false };
  });
}

/**
 * Questions per day needed to reach `target` answers by the end of `deadline`
 * (today included). Null when the deadline has passed.
 */
export function perDayFor(args: {
  answered: number;
  answeredToday: number;
  target: number;
  today: string;
  deadline: string;
}) {
  const days = toDay(args.deadline) - toDay(args.today) + 1;
  if (days <= 0) return null;
  const remaining = args.target - (args.answered - args.answeredToday);
  return Math.max(0, Math.ceil(remaining / days));
}

export type SeriesPoint = { day: number; value: number };

/** Cumulative answers per day from the daily log (only days up to today). */
export function actualSeries(daily: Record<string, number>, today: string): SeriesPoint[] {
  const t = toDay(today);
  const days = Object.keys(daily)
    .filter(isDate)
    .map(toDay)
    .filter((d) => d <= t)
    .sort((a, b) => a - b);
  if (!days.length) return [];
  const out: SeriesPoint[] = [];
  let total = 0;
  for (let d = days[0]; d <= t; d++) {
    total += daily[fromDay(d)] ?? 0;
    out.push({ day: d, value: total });
  }
  return out;
}

/** Planned cumulative answers from today (end of today) until `endDay`. */
export function plannedSeries(args: {
  answered: number;
  answeredToday: number;
  perDay: number;
  today: string;
  endDay: number;
}): SeriesPoint[] {
  const t = toDay(args.today);
  const start = args.answered - args.answeredToday;
  const out: SeriesPoint[] = [];
  for (let d = t; d <= args.endDay; d++) {
    out.push({ day: d, value: Math.max(args.answered, start + args.perDay * (d - t + 1)) });
  }
  return out;
}
