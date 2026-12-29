export interface Week {
  id: string;
  startDate: string;
  endDate: string;
  previousWeekId: string;
  nextWeekId: string;
}

const DAY = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const WEEK_RE = /^(\d{4})-W(\d{2})$/;

export function parseDate(s: string): Date | null {
  const m = DATE_RE.exec(s);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return formatDate(d) === s ? d : null;
}

export function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function mondayOf(d: Date): Date {
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  return new Date(d.getTime() - dow * DAY);
}

/** ISO week id (YYYY-Www) of the week containing the given Monday-based date. */
function isoWeekId(d: Date): string {
  const thursday = new Date(mondayOf(d).getTime() + 3 * DAY);
  const year = thursday.getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  const week = Math.floor((thursday.getTime() - jan1) / DAY / 7) + 1;
  return `${year}-W${String(week).padStart(2, "0")}`;
}

function buildWeek(monday: Date): Week {
  return {
    id: isoWeekId(monday),
    startDate: formatDate(monday),
    endDate: formatDate(new Date(monday.getTime() + 6 * DAY)),
    previousWeekId: isoWeekId(new Date(monday.getTime() - 7 * DAY)),
    nextWeekId: isoWeekId(new Date(monday.getTime() + 7 * DAY)),
  };
}

export function weekContaining(date: string): Week | null {
  const d = parseDate(date);
  return d ? buildWeek(mondayOf(d)) : null;
}

export function weekById(id: string): Week | null {
  const m = WEEK_RE.exec(id);
  if (!m) return null;
  const year = +m[1];
  const week = +m[2];
  // ISO week 1 contains 4 January.
  const week1Monday = mondayOf(new Date(Date.UTC(year, 0, 4)));
  const monday = new Date(week1Monday.getTime() + (week - 1) * 7 * DAY);
  const built = buildWeek(monday);
  return built.id === id ? built : null; // rejects e.g. 2027-W53, 2026-W00
}
