import type { Calendar, IsoDate, Week } from "./types";

// AD-4: the only module that creates or compares dates. Everyone else treats IsoDate as an opaque string.
// No date library: ISO week rules (Monday start, week 1 contains 4 January) by UTC day arithmetic.

const MS_PER_DAY = 86_400_000;
const BRUSSELS = "Europe/Brussels";

const pad = (n: number, width: number) => String(n).padStart(width, "0");

function toMs(date: IsoDate): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromMs(ms: number): IsoDate {
  const dt = new Date(ms);
  return `${pad(dt.getUTCFullYear(), 4)}-${pad(dt.getUTCMonth() + 1, 2)}-${pad(dt.getUTCDate(), 2)}`;
}

/** True only for a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return fromMs(toMs(value)) === value;
}

export function weekOf(date: IsoDate): Week {
  if (!isIsoDate(date)) throw new Error(`Not an ISO date: ${date}`);
  const ms = toMs(date);
  const weekday = (new Date(ms).getUTCDay() + 6) % 7; // Monday = 0
  const monday = ms - weekday * MS_PER_DAY;
  const thursday = monday + 3 * MS_PER_DAY; // the Thursday decides the ISO year
  const isoYear = new Date(thursday).getUTCFullYear();
  const weekNumber = Math.floor((thursday - Date.UTC(isoYear, 0, 1)) / MS_PER_DAY / 7) + 1;
  const days = Array.from({ length: 7 }, (_, i) => fromMs(monday + i * MS_PER_DAY));
  return {
    id: `${isoYear}-W${pad(weekNumber, 2)}`,
    start: days[0],
    end: days[6],
    days,
  };
}

export interface DayParts {
  weekday: number; // 0 = Monday .. 6 = Sunday
  day: number; // day of month
  month: number; // 1..12
  year: number;
}

/** Splits a date for display. Formatting stays outside this module, but only Calendar reads the string. */
export function dayParts(date: IsoDate): DayParts {
  if (!isIsoDate(date)) throw new Error(`Not an ISO date: ${date}`);
  const dt = new Date(toMs(date));
  return {
    weekday: (dt.getUTCDay() + 6) % 7,
    day: dt.getUTCDate(),
    month: dt.getUTCMonth() + 1,
    year: dt.getUTCFullYear(),
  };
}

export function shift(week: Week, weeks: -1 | 1): Week {
  return weekOf(fromMs(toMs(week.start) + weeks * 7 * MS_PER_DAY));
}

/** The device clock read in Europe/Brussels, as a calendar date. */
export function brusselsToday(now: Date = new Date()): IsoDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BRUSSELS,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function createCalendar(clock: () => Date = () => new Date()): Calendar {
  return {
    today: () => brusselsToday(clock()),
    weekOf,
    shift,
  };
}
