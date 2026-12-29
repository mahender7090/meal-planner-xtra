// All screen text lives here, in English (INV-5). Recipe names and recipe content
// are never translated or edited: they are shown exactly as the catalogue holds them.

import { DateString, isValidDate, isoWeekday, weekDates, weekStart } from '../domain/dates';
import type { SaveFailure } from '../controller/plan-controller';

const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parts(date: DateString) {
  const [y, m, d] = date.split('-').map(Number);
  return { year: y, month: MONTH_SHORT[m - 1], day: d };
}

/** "Tue" */
export const dayShort = (date: DateString) => DAY_SHORT[isoWeekday(date) - 1];

/** "Tue 5 Jan" */
export function dateLabel(date: string): string {
  if (!isValidDate(date)) return date;
  const p = parts(date);
  return `${dayShort(date)} ${p.day} ${p.month}`;
}

/** "Tuesday 5 Jan" */
export function longDateLabel(date: string): string {
  if (!isValidDate(date)) return date;
  const p = parts(date);
  return `${DAY_LONG[isoWeekday(date) - 1]} ${p.day} ${p.month}`;
}

/** "4–10 Jan 2027", "28 Dec – 3 Jan 2027" or "28 Dec 2026 – 3 Jan 2027". */
export function weekRange(anyDateInWeek: DateString): string {
  const days = weekDates(anyDateInWeek);
  const first = parts(days[0]);
  const last = parts(days[6]);
  if (first.year !== last.year) {
    return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
  }
  if (first.month !== last.month) {
    return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  }
  return `${first.day}–${last.day} ${last.month} ${last.year}`;
}

export const strings = {
  appTitle: 'Meal planner',
  today: 'Today',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  addMeal: 'Add a meal',
  cancel: 'Cancel',
  emptyDayTitle: 'Nothing planned yet',
  emptyDayHint: 'Pick a recipe below to fill this day.',
  suggestedHeading: 'Suggested recipes',
  glanceHeading: 'This week at a glance',
  plannedHeading: 'Planned',
  dayHeading: 'Choose a day',
  recipeHeading: 'Choose a recipe',
  saveDisabled: 'Choose a recipe',
  saveTo: (date: string) => `Save to ${longDateLabel(date)}`,
  recipesUnavailable: "We can't load the recipes right now.",
  tryAgain: 'Try again',
  storageUnavailable: "This device can't keep your plan. Free up space and try again.",
  photoFallbackLabel: 'No photo available',
};

export const messages = {
  saved: (recipe: string, date: string) => `Saved. ${recipe} is on ${longDateLabel(date)}.`,
  failure(
    reason: SaveFailure,
    ctx: { recipe: string; date: string; openWeek: DateString }
  ): string | null {
    switch (reason) {
      case 'duplicate-on-day':
        return `Not saved. ${ctx.recipe} is already planned on ${dateLabel(ctx.date)}. Your plan has not changed.`;
      case 'date-outside-week':
        return `Not saved. ${dateLabel(ctx.date)} is not in this week (${weekRange(weekStart(ctx.openWeek))}). Choose a day from this week.`;
      case 'recipe-not-in-catalogue':
        return "Not saved. We can't find that recipe in the catalogue. Choose another recipe.";
      case 'save-failed':
        return 'Not saved. Something went wrong on this device. Your earlier meals are still there. Try again.';
      case 'save-in-progress':
        return null; // A second press while saving does nothing.
    }
  },
};
