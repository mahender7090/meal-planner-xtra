// One module owns "today", weeks and day identity (AD-4, INV-4).
// Dates are plain "YYYY-MM-DD" strings with no time and no time zone.

export type DateString = string;

const DAY_MS = 86_400_000;
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export type Clock = () => Date;

function toUtcMs(date: DateString): number {
  const m = DATE_PATTERN.exec(date);
  if (!m) throw new Error(`Invalid date: ${date}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function fromUtcMs(ms: number): DateString {
  const d = new Date(ms);
  const y = String(d.getUTCFullYear()).padStart(4, "0");
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const da = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

/** True only for a real calendar date written exactly as YYYY-MM-DD. */
export function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  return fromUtcMs(toUtcMs(value)) === value;
}

export function addDays(date: DateString, days: number): DateString {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

/** 0 = Sunday ... 6 = Saturday. */
function weekdayIndex(date: DateString): number {
  return new Date(toUtcMs(date)).getUTCDay();
}

/** Monday of the ISO week containing the date. */
export function mondayOf(date: DateString): DateString {
  const offset = (weekdayIndex(date) + 6) % 7;
  return addDays(date, -offset);
}

/** The seven dates Monday to Sunday of the week containing the date. */
export function weekDays(date: DateString): DateString[] {
  const monday = mondayOf(date);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function shiftWeek(date: DateString, weeks: number): DateString {
  return addDays(mondayOf(date), weeks * 7);
}

/** ISO week id such as "2027-W01". The ISO year can differ from the calendar year. */
export function weekId(date: DateString): string {
  const monday = mondayOf(date);
  const thursday = addDays(monday, 3);
  const isoYear = Number(thursday.slice(0, 4));
  const jan1 = `${isoYear}-01-01`;
  const week = Math.floor((toUtcMs(thursday) - toUtcMs(jan1)) / DAY_MS / 7) + 1;
  return `${isoYear}-W${String(week).padStart(2, "0")}`;
}

function lastSundayUtcMs(year: number, monthIndex: number): number {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0));
  return Date.UTC(year, monthIndex, lastDay.getUTCDate() - lastDay.getUTCDay());
}

/**
 * Brussels offset from UTC in hours: +2 from 01:00 UTC on the last Sunday of March
 * until 01:00 UTC on the last Sunday of October, +1 otherwise (EU rule).
 * Hand-written so the result never depends on the JS runtime's Intl time zone data
 * (architecture open question, fallback agreed).
 */
function brusselsOffsetHours(utcMs: number): number {
  const year = new Date(utcMs).getUTCFullYear();
  const start = lastSundayUtcMs(year, 2) + 3_600_000;
  const end = lastSundayUtcMs(year, 9) + 3_600_000;
  return utcMs >= start && utcMs < end ? 2 : 1;
}

/** "Today" as a calendar date in Europe/Brussels. The clock is injectable for tests. */
export function todayInBrussels(clock: Clock = () => new Date()): DateString {
  const utcMs = clock().getTime();
  return fromUtcMs(utcMs + brusselsOffsetHours(utcMs) * 3_600_000);
}

/** "Tue 5 Jan" */
export function formatShortDay(date: DateString): string {
  const d = new Date(toUtcMs(date));
  return `${SHORT_DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${SHORT_MONTHS[d.getUTCMonth()]}`;
}

/** "Tuesday 5 Jan" */
export function formatLongDay(date: DateString): string {
  const d = new Date(toUtcMs(date));
  return `${LONG_DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${SHORT_MONTHS[d.getUTCMonth()]}`;
}

/** "Mon" */
export function shortDayName(date: DateString): string {
  return SHORT_DAYS[weekdayIndex(date)];
}

/** Day of month as a number. */
export function dayOfMonth(date: DateString): number {
  return Number(date.slice(8, 10));
}

/** "4 Jan – 10 Jan" for the week containing the date. */
export function formatWeekRange(date: DateString): string {
  const days = weekDays(date);
  const short = (d: DateString) => `${dayOfMonth(d)} ${SHORT_MONTHS[Number(d.slice(5, 7)) - 1]}`;
  return `${short(days[0])} – ${short(days[6])}`;
}
