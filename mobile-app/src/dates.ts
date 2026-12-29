const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });

/**
 * Gives the day of the month.
 *
 * @param date The date in the form YYYY-MM-DD.
 * @returns The number of the day, for example 5.
 */
export function dayNumber(date: string): number {
  return Number(date.slice(8));
}

/**
 * Gives the English name of the weekday.
 *
 * @param date The date in the form YYYY-MM-DD.
 * @returns The name, for example "Tuesday".
 */
export function weekdayName(date: string): string {
  return weekday.format(new Date(date));
}

/**
 * Writes a day with its month.
 *
 * @param date The date in the form YYYY-MM-DD.
 * @returns The text, for example "5 January".
 */
function dayAndMonth(date: string): string {
  return `${dayNumber(date)} ${month.format(new Date(date))}`;
}

/**
 * Writes a complete date for the user.
 *
 * @param date The date in the form YYYY-MM-DD.
 * @returns The text, for example "Tuesday 5 January".
 */
export function dayLabel(date: string): string {
  return `${weekdayName(date)} ${dayAndMonth(date)}`;
}

/**
 * Writes the first and the last day of a week, without the year.
 *
 * @param dates The seven dates of the week, Monday first.
 * @param separator The text between the two days, for example " to ".
 * @returns The text, for example "4 to 10 January" or "28 December to 3 January".
 */
export function rangeLabel(dates: string[], separator: string): string {
  const [first, last] = [dates[0]!, dates.at(-1)!];
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  return `${sameMonth ? dayNumber(first) : dayAndMonth(first)}${separator}${dayAndMonth(last)}`;
}

/**
 * Writes the title of a week. The year is with both days when the week is in two years.
 *
 * @param dates The seven dates of the week, Monday first.
 * @returns The text, for example "4–10 January 2027".
 */
export function weekTitle(dates: string[]): string {
  const [first, last] = [dates[0]!, dates.at(-1)!];
  if (first.slice(0, 4) !== last.slice(0, 4)) {
    return `${dayAndMonth(first)} ${first.slice(0, 4)} – ${dayAndMonth(last)} ${last.slice(0, 4)}`;
  }
  return `${shortRange(dates)} ${last.slice(0, 4)}`;
}

/**
 * Writes the first and the last day of a week in the short form with a dash.
 *
 * @param dates The seven dates of the week, Monday first.
 * @returns The text, for example "4–10 January" or "28 December – 3 January".
 */
export function shortRange(dates: string[]): string {
  const sameMonth = dates[0]!.slice(0, 7) === dates.at(-1)!.slice(0, 7);
  return rangeLabel(dates, sameMonth ? "–" : " – ");
}
