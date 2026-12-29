const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SHORT = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Today as YYYY-MM-DD in Europe/Brussels, read from the device clock (INV-6). */
export function todayBrussels(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

const parts = (iso: string) => iso.split("-").map(Number) as [number, number, number];
/** 0 = Monday ... 6 = Sunday */
const weekdayIndex = (iso: string) => {
  const [y, m, d] = parts(iso);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
};

export const shortWeekday = (iso: string) => SHORT[weekdayIndex(iso)];
export const weekdayName = (iso: string) => WEEKDAYS[weekdayIndex(iso)];
export const dayNumber = (iso: string) => parts(iso)[2];
/** "2027-01-05" -> "5 Jan 2027" */
export const shortDate = (iso: string) => { const [y, m, d] = parts(iso); return `${d} ${MONTHS[m - 1]} ${y}`; };
/** "2027-01-05" -> "Tuesday 5 January" */
export const longDate = (iso: string) => { const [, m, d] = parts(iso); return `${weekdayName(iso)} ${d} ${FULL_MONTHS[m - 1]}`; };
/** "Week 2 · 11 – 17 Jan 2027" style range */
export const weekRange = (start: string, end: string) => {
  const [, m1, d1] = parts(start); const [y2, m2, d2] = parts(end);
  return m1 === m2 ? `${d1} – ${d2} ${MONTHS[m2 - 1]} ${y2}` : `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y2}`;
};
export const weekNumber = (weekId: string) => Number(weekId.split("-W")[1]);
