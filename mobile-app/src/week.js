// Pure date helpers. Dates are plain "YYYY-MM-DD" strings; all math is done in UTC
// so the device time zone never shifts a date. Weeks are ISO weeks (Monday to Sunday).

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Returns a UTC Date for a valid calendar date string, else null (rejects 2027-02-30). */
export function parseDate(text) {
  const m = ISO_DATE.exec(String(text));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date;
}

export function toIso(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(text, days) {
  const date = parseDate(text);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** 0 = Monday ... 6 = Sunday */
export function weekdayIndex(text) {
  return (parseDate(text).getUTCDay() + 6) % 7;
}

export function mondayOf(text) {
  return addDays(text, -weekdayIndex(text));
}

/** The seven dates of the week that starts on the given Monday. */
export function weekDates(monday) {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** ISO year and week number: 2027-01-03 belongs to 2026 week 53. */
export function isoWeek(text) {
  const thursday = parseDate(addDays(text, 3 - weekdayIndex(text)));
  const year = thursday.getUTCFullYear();
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const week = 1 + Math.round(((thursday - jan4) / 86400000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return { year, week, id: `${year}-W${String(week).padStart(2, '0')}` };
}

/** True when the date lies in the week that starts on `monday`. */
export function isInWeek(text, monday) {
  return parseDate(text) !== null && mondayOf(text) === monday;
}

/** Today's calendar date in Europe/Brussels, read from the device clock. */
export function brusselsToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function formatShort(text) {
  const d = parseDate(text);
  return `${d.getUTCDate()} ${MONTH_NAMES[d.getUTCMonth()]}`;
}

export function formatLong(text) {
  return `${DAY_NAMES[weekdayIndex(text)]} ${formatShort(text)}`;
}
