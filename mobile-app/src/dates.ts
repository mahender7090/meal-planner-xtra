// The screen's only date logic (AD-6): today's calendar date in Europe/Brussels, and display formatting
// of YYYY-MM-DD strings. Week membership is never computed here.
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function todayInBrussels(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (t: string) => parts.find(p => p.type === t)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function split(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m, d, weekday: WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] };
}

export const weekdayName = (date: string) => split(date).weekday;
export const dayMonth = (date: string) => { const p = split(date); return `${p.d} ${MONTHS[p.m - 1]}`; };
/** "Tuesday 5 Jan" */
export const longDay = (date: string) => `${weekdayName(date)} ${dayMonth(date)}`;
/** "28 Dec – 3 Jan" */
export const rangeLabel = (first: string, last: string) => `${dayMonth(first)} – ${dayMonth(last)}`;
