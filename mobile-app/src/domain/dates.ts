// The one module that owns "today", weeks and day identity (AD-4, INV-4).
// Dates are calendar strings "YYYY-MM-DD" with no time and no time zone.
// Pure functions only: no React Native, Expo or storage imports.

export type DateString = string; // YYYY-MM-DD
export type WeekId = string; // YYYY-Www, for example 2027-W01

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function toUtcMs(date: DateString): number {
  const match = DATE_PATTERN.exec(date);
  if (!match) return NaN;
  const [, y, m, d] = match;
  return Date.UTC(Number(y), Number(m) - 1, Number(d));
}

function fromUtcMs(ms: number): DateString {
  const d = new Date(ms);
  const y = String(d.getUTCFullYear()).padStart(4, '0');
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isValidDate(date: string): boolean {
  const ms = toUtcMs(date);
  return !Number.isNaN(ms) && fromUtcMs(ms) === date;
}

export function addDays(date: DateString, days: number): DateString {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

export function addWeeks(date: DateString, weeks: number): DateString {
  return addDays(date, weeks * 7);
}

/** ISO weekday: Monday = 1 ... Sunday = 7. */
export function isoWeekday(date: DateString): number {
  const day = new Date(toUtcMs(date)).getUTCDay(); // Sunday = 0
  return day === 0 ? 7 : day;
}

/** The Monday of the week that contains the date. */
export function weekStart(date: DateString): DateString {
  return addDays(date, 1 - isoWeekday(date));
}

/** The seven dates of the week that contains the date, Monday to Sunday. */
export function weekDates(date: DateString): DateString[] {
  const monday = weekStart(date);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** ISO year-week of a date, for example 2027-W01 or 2026-W53. */
export function isoWeekId(date: DateString): WeekId {
  // The ISO week belongs to the year of its Thursday.
  const thursday = addDays(date, 4 - isoWeekday(date));
  const year = Number(thursday.slice(0, 4));
  const jan1 = Date.UTC(year, 0, 1);
  const dayOfYear = Math.round((toUtcMs(thursday) - jan1) / DAY_MS);
  const week = Math.floor(dayOfYear / 7) + 1;
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/** True when `date` is a real date inside the week that contains `openWeek`. */
export function isDateInWeek(date: string, openWeek: DateString): boolean {
  if (!isValidDate(date)) return false;
  return weekDates(openWeek).includes(date);
}

// --- "Today" in Europe/Brussels ------------------------------------------------
// A small hand-written offset rule instead of Intl, so the result does not depend
// on the Hermes runtime's time-zone support (architecture open question, agreed
// fallback). EU rule: summer time (UTC+2) runs from the last Sunday of March
// 01:00 UTC to the last Sunday of October 01:00 UTC; otherwise UTC+1.

function lastSundayUtcMs(year: number, monthIndex: number, hourUtc: number): number {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0));
  const back = lastDay.getUTCDay(); // days back to the previous Sunday
  return Date.UTC(year, monthIndex, lastDay.getUTCDate() - back, hourUtc);
}

function brusselsOffsetHours(utcMs: number): number {
  const year = new Date(utcMs).getUTCFullYear();
  const summerStart = lastSundayUtcMs(year, 2, 1);
  const summerEnd = lastSundayUtcMs(year, 9, 1);
  return utcMs >= summerStart && utcMs < summerEnd ? 2 : 1;
}

/** Today's calendar date in Europe/Brussels. The clock is injectable for tests. */
export function brusselsToday(now: Date = new Date()): DateString {
  const utcMs = now.getTime();
  return fromUtcMs(utcMs + brusselsOffsetHours(utcMs) * 60 * 60 * 1000);
}
