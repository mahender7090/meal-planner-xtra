import { dayParts } from "./domain/calendar";
import type { IsoDate, Week } from "./domain/types";

// INV-4: all screen text comes from this one English file. Recipe content is never translated.
// Wording follows EXPERIENCE.md "Voice and Tone" and "State Patterns".

export const strings = {
  appTitle: "My week",
  nothingPlanned: "Nothing planned",
  addMeal: "Add meal",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  back: "Back",
  loadingWeek: "Loading your plan",
  planCannotBeRead: "Your saved plan could not be loaded.",
  recipesCannotBeLoaded: "The recipes could not be loaded.",
  tryAgain: "Try again",
  allCategories: "All",
  saveFailed: "Problem saving the Meal. Please try again",
  recipeNotInCatalogue: "This recipe is not in the catalogue.",
  devForceFailure: "Dev only: force save to fail",
  // S2: recipe screen. The two headings are Dutch in the mockup, so they stay Dutch.
  recipeTitle: "Recipe",
  ingredientsHeading: "Ingrediënten",
  stepsHeading: "Bereiding",
  sourceLabel: "Source",
  recipeCannotBeLoaded: "This recipe could not be loaded.",
  addToDay: "Add to day",
  alreadyPlanned: "already planned",
  addToPlan: "Add to plan",
  // S3: repeat dialog
  alreadyPlannedTitle: "Already planned",
  cancel: "Cancel",
  addAgain: "Add again",
  // S4: meal actions, move and remove
  changeFailed: "Problem saving the change. Please try again",
  viewRecipe: "View recipe",
  moveToAnotherDay: "Move to another day",
  removeFromPlan: "Remove from plan",
  moveHere: "Move here",
  removeTitle: "Remove from plan?",
  remove: "Remove",
  mealActions: "Meal actions",
} as const;

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const weekdayShort = (date: IsoDate) => SHORT_WEEKDAYS[dayParts(date).weekday];
export const dayNumber = (date: IsoDate) => dayParts(date).day;

export const weekdayName = (date: IsoDate) => WEEKDAYS[dayParts(date).weekday];
export const shortMonth = (date: IsoDate) => MONTHS[dayParts(date).month - 1].slice(0, 3);
export const longMonth = (date: IsoDate) => MONTHS[dayParts(date).month - 1];

/** "5 January" */
export function dayAndMonth(date: IsoDate): string {
  return `${dayParts(date).day} ${longMonth(date)}`;
}

/** "Tuesday 5 January" */
export function fullDay(date: IsoDate): string {
  return `${weekdayName(date)} ${dayAndMonth(date)}`;
}

/** "Tuesday 5 Jan" (toast, banner) */
export function shortDay(date: IsoDate): string {
  return `${weekdayName(date)} ${dayParts(date).day} ${shortMonth(date)}`;
}

/** "4 – 10 Jan" or "28 Dec – 3 Jan" (week stepper label, as in the mockup) */
export function weekLabel(week: Week): string {
  const start = dayParts(week.start);
  const end = dayParts(week.end);
  const from = start.month === end.month ? `${start.day}` : `${start.day} ${shortMonth(week.start)}`;
  return `${from} – ${end.day} ${shortMonth(week.end)}`;
}

/** "Week 1 · 2027" from "2027-W01" (week stepper sub-label, ISO year) */
export function isoWeekText(week: Week): string {
  const [year, number] = week.id.split("-W");
  return `Week ${Number(number)} · ${year}`;
}

/** "29 Dec · Today" for today, "30 Dec" for other days (day card header) */
export function dayHeaderDate(date: IsoDate, isToday: boolean): string {
  const text = `${dayParts(date).day} ${shortMonth(date)}`;
  return isToday ? `${text} · Today` : text;
}

/** "Add to Tuesday 5 Jan" (title of the recipe list) */
export const addToTitle = (date: IsoDate) => `Add to ${shortDay(date)}`;

/** "Hoofdgerecht · 4 personen" (recipe list row; Dutch as the catalogue holds it) */
export const recipeMeta = (category: string, yieldText: string) => `${category} · ${yieldText}`;

/** "Pompoenrisotto met pecorino is already planned on Tuesday 5 January. Add it again?" */
export const duplicateTail = (date: IsoDate) => ` is already planned on ${fullDay(date)}. Add it again?`;
export const duplicateText = (recipe: string, date: IsoDate) => `${recipe}${duplicateTail(date)}`;

/** "Pompoenrisotto met pecorino · now on Tuesday 5 Jan" (move sheet subtitle) */
export const moveSubtitle = (recipe: string, date: IsoDate) => `${recipe} · now on ${shortDay(date)}`;

/** Remove dialog body; the recipe name is shown bold by the dialog. */
export const removeText = (date: IsoDate) => ` will be removed from ${fullDay(date)}. Your other meals stay as they are.`;

export const toastAdded = (date: IsoDate) => `Added to ${shortDay(date)}`;

/** "That day is not in this week. Choose a day from 4 to 10 January." */
export function dateOutsideWeek(week: Week): string {
  const start = dayParts(week.start);
  const end = dayParts(week.end);
  const range =
    start.month === end.month
      ? `${start.day} to ${end.day} ${longMonth(week.end)}`
      : `${dayAndMonth(week.start)} to ${dayAndMonth(week.end)}`;
  return `That day is not in this week. Choose a day from ${range}.`;
}
