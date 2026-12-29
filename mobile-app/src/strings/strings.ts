// All screen text lives here (AD-7, INV-5). Recipe content is never translated.
import { dayOfMonth, formatLongDay, formatShortDay, formatWeekRange, shortDayName } from "../domain/dates";
import type { ScheduleFailure } from "../domain/validation";

export const strings = {
  appTitle: "Meal planner",
  today: "Today",
  previousWeek: "Previous week",
  nextWeek: "Next week",
  addMeal: "Add a meal",
  chooseRecipe: "Choose a recipe",
  cancel: "Cancel",
  back: "Back",
  nothingPlanned: "Nothing planned yet",
  pickRecipeBelow: "Pick a recipe below to fill this day.",
  suggestedHeading: "Suggested for this day",
  glanceHeading: "This week at a glance",
  plannedHeading: "Planned",
  chooseDay: "Choose a day",
  chooseRecipeHeading: "Choose a recipe",
  tryAgain: "Try again",
  recipesCannotLoad: "We can't load the recipes right now.",
  recipeCannotLoad: "We can't show this recipe right now. Your plan has not changed.",
  storageUnavailable: "This device can't keep your plan. Free up space and try again.",
  ingredients: "Ingredients",
  steps: "Preparation",
  yield: "Yield",
  source: "Based on",
  saveToDay: (date: string) => `Save to ${formatShortDay(date)}`,
  weekLabel: (date: string, id: string) => `${formatWeekRange(date)} · ${id}`,
  plannedChip: (date: string) => `Planned ${formatShortDay(date)}`,
  dayTabLabel: (date: string, count: number) =>
    `${shortDayName(date)} ${dayOfMonth(date)}, ${count} ${count === 1 ? "meal" : "meals"}`,
  saved: (recipe: string, date: string) => `Saved. ${recipe} is on ${formatLongDay(date)}.`,
  saveFailed:
    "Not saved. Something went wrong on this device. Your earlier meals are still there. Try again.",
  notSaved: (reason: ScheduleFailure, recipe: string, date: string, weekRange: string) => {
    switch (reason) {
      case "duplicate-on-day":
        return `Not saved. ${recipe} is already planned on ${formatShortDay(date)}. Your plan has not changed.`;
      case "date-outside-week":
        return `Not saved. ${date} is not in this week (${weekRange}). Choose a day from this week.`;
      case "recipe-not-in-catalogue":
        return "Not saved. We can't find that recipe in the catalogue. Choose another recipe.";
    }
  },
} as const;
