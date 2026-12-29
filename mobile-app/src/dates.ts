// Calendar dates are plain 'YYYY-MM-DD' strings and weeks are 'YYYY-Www' (spine AD-6). All maths is in UTC so the
// device time zone never shifts a date; "today" is read separately in Europe/Brussels (brief: working assumptions).
const DAY_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_SHORT = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const toUtc = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const fromUtc = (d: Date) => d.toISOString().slice(0, 10);

export const addDays = (s: string, n: number) => {
  const d = toUtc(s);
  d.setUTCDate(d.getUTCDate() + n);
  return fromUtc(d);
};
/** 0 = Monday ... 6 = Sunday */
export const weekday = (s: string) => (toUtc(s).getUTCDay() + 6) % 7;
export const mondayOf = (s: string) => addDays(s, -weekday(s));
export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
export const dayOfMonth = (s: string) => toUtc(s).getUTCDate();

export function isoWeek(s: string): string {
  const d = toUtc(s);
  d.setUTCDate(d.getUTCDate() + 3 - weekday(s)); // the Thursday of this week decides the ISO year
  const year = d.getUTCFullYear();
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const week = 1 + Math.round(((d.getTime() - jan4.getTime()) / 86400000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/** Today's date in Europe/Brussels from the device clock. */
export function todayInBrussels(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t: string) => parts.find(p => p.type === t)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export const longLabel = (s: string) => `${DAY_LONG[weekday(s)]} ${dayOfMonth(s)} ${MONTH[toUtc(s).getUTCMonth()]}`;
export const chipLabel = (s: string) => `${DAY_LONG[weekday(s)].slice(0, 3)} ${dayOfMonth(s)}`;
export const tileLabel = (s: string) => DAY_SHORT[weekday(s)];
const monthShort = (s: string) => MONTH[toUtc(s).getUTCMonth()].slice(0, 3);
export const rangeLabel = (monday: string, withYear = true) => {
  const sunday = addDays(monday, 6);
  return `${dayOfMonth(monday)} ${monthShort(monday)} – ${dayOfMonth(sunday)} ${monthShort(sunday)}${withYear ? ` ${toUtc(sunday).getUTCFullYear()}` : ''}`;
};
