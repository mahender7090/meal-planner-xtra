const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const brusselsDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Brussels",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Signals that a text is not an existing ISO year-week. */
export class InvalidWeekError extends Error {
  /**
   * @param week The text that was rejected.
   */
  constructor(week: string) {
    super(`"${week}" is not a valid week. Use a form such as 2027-W01.`);
    this.name = "InvalidWeekError";
  }
}

/**
 * Writes a date as text. The calculations use midnight UTC for each calendar
 * date, so that a change to or from summer time cannot move a date.
 *
 * @param date Midnight UTC of the calendar date.
 * @returns The date in the form YYYY-MM-DD.
 */
function toDateText(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Adds days to a calendar date.
 *
 * @param date Midnight UTC of the calendar date.
 * @param days The number of days to add. It can be negative.
 * @returns Midnight UTC of the new date.
 */
function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MILLISECONDS_PER_DAY);
}

/**
 * Finds the Monday of the week that contains a date.
 *
 * @param date Midnight UTC of the calendar date.
 * @returns Midnight UTC of the Monday.
 */
function mondayOf(date: Date): Date {
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

/**
 * Finds the ISO year-week of a calendar date. The Thursday of a week decides
 * to which year the week belongs, so 1 January can be in a week of the
 * previous year.
 *
 * @param date Midnight UTC of the calendar date.
 * @returns The ISO year-week, for example 2026-W53.
 */
function weekOfDate(date: Date): string {
  const thursday = addDays(mondayOf(date), 3);
  const year = thursday.getUTCFullYear();
  const daysSinceNewYear = (thursday.getTime() - Date.UTC(year, 0, 1)) / MILLISECONDS_PER_DAY;
  const weekNumber = Math.floor(daysSinceNewYear / 7) + 1;
  return `${String(year).padStart(4, "0")}-W${String(weekNumber).padStart(2, "0")}`;
}

/**
 * Finds the calendar date of a moment in time, seen from Brussels. The caller
 * supplies the moment, because only the device of the user knows what "today" is.
 *
 * @param moment The moment in time, for example the clock of the device.
 * @returns The date in the form YYYY-MM-DD.
 */
export function dateOfMoment(moment: Date): string {
  const parts = new Map(brusselsDate.formatToParts(moment).map((part) => [part.type, part.value]));
  return `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}`;
}

/**
 * Finds the ISO year-week that contains a moment in time, seen from Brussels.
 *
 * @param moment The moment in time, for example the clock of the device.
 * @returns The ISO year-week, for example 2027-W01.
 */
export function weekOfMoment(moment: Date): string {
  return weekOfDate(new Date(dateOfMoment(moment)));
}

/**
 * Lists the dates of a week.
 *
 * @param week The ISO year-week, for example 2027-W01.
 * @returns Seven dates in the form YYYY-MM-DD, Monday first.
 * @throws InvalidWeekError when the text has another form or the week does not exist in that year.
 */
export function datesOfWeek(week: string): string[] {
  const match = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!match) {
    throw new InvalidWeekError(week);
  }
  // 4 January is always in the first ISO week of its year.
  const firstMonday = mondayOf(new Date(Date.UTC(Number(match[1]), 0, 4)));
  const monday = addDays(firstMonday, (Number(match[2]) - 1) * 7);
  // A week number that the year does not have ends up in another year, so the
  // calculation back to a week gives a different text.
  if (weekOfDate(monday) !== week) {
    throw new InvalidWeekError(week);
  }
  return Array.from({ length: 7 }, (_, day) => toDateText(addDays(monday, day)));
}

/**
 * Finds the week that is a number of weeks before or after another week.
 *
 * @param week The ISO year-week from which to count, for example 2027-W01.
 * @param weeks The number of weeks to add. It is negative for an earlier week.
 * @returns The ISO year-week, for example 2026-W53.
 * @throws InvalidWeekError when the week from which to count does not exist.
 */
export function weekAfter(week: string, weeks: number): string {
  return weekOfDate(addDays(new Date(datesOfWeek(week)[0]!), weeks * 7));
}
