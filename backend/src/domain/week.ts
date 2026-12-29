// AD-6: the only module that converts between dates (YYYY-MM-DD) and ISO weeks (YYYY-Www).

const DAY_MS = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const WEEK_RE = /^(\d{4})-W(\d{2})$/;

function toUtc(date: string): number | null {
  const m = DATE_RE.exec(date);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const back = new Date(t).toISOString().slice(0, 10);
  return back === date ? t : null; // rejects 2026-02-30 and similar
}

function fromUtc(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

export function isValidDate(date: string): boolean {
  return toUtc(date) !== null;
}

/** Monday (UTC ms) of ISO week 1 of `year`: the week containing 4 January. */
function week1Monday(year: number): number {
  const jan4 = Date.UTC(year, 0, 4);
  const dow = (new Date(jan4).getUTCDay() + 6) % 7; // Mon=0
  return jan4 - dow * DAY_MS;
}

function formatWeek(year: number, week: number): string {
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function weekOfDate(date: string): string {
  const t = toUtc(date);
  if (t === null) throw new Error(`Invalid date: ${date}`);
  const dow = (new Date(t).getUTCDay() + 6) % 7;
  const thursday = t - dow * DAY_MS + 3 * DAY_MS; // the ISO year is the Thursday's year
  const isoYear = new Date(thursday).getUTCFullYear();
  const week = Math.floor((thursday - week1Monday(isoYear)) / (7 * DAY_MS)) + 1;
  return formatWeek(isoYear, week);
}

function mondayOfWeek(week: string): number | null {
  const m = WEEK_RE.exec(week);
  if (!m) return null;
  const year = Number(m[1]);
  const w = Number(m[2]);
  if (w < 1) return null;
  const monday = week1Monday(year) + (w - 1) * 7 * DAY_MS;
  return weekOfDate(fromUtc(monday)) === week ? monday : null; // rejects W54, or W53 in a 52-week year
}

export function isValidWeek(week: string): boolean {
  return mondayOfWeek(week) !== null;
}

export interface WeekInfo {
  week: string;
  dates: string[]; // Monday..Sunday
  previousWeek: string;
  nextWeek: string;
}

export function weekInfo(week: string): WeekInfo {
  const monday = mondayOfWeek(week);
  if (monday === null) throw new Error(`Invalid week: ${week}`);
  const dates = Array.from({ length: 7 }, (_, i) => fromUtc(monday + i * DAY_MS));
  return {
    week,
    dates,
    previousWeek: weekOfDate(fromUtc(monday - 7 * DAY_MS)),
    nextWeek: weekOfDate(fromUtc(monday + 7 * DAY_MS)),
  };
}
