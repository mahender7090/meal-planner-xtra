// Business rules as pure functions (AD-5). No React Native, Expo or storage imports.
import { DateString, isValidDate } from "./dates";

export type PlannedMeal = {
  id: string;
  date: DateString;
  recipeId: string;
};

export type ScheduleFailure = "date-outside-week" | "recipe-not-in-catalogue" | "duplicate-on-day";

export type ValidationResult = { ok: true } | { ok: false; reason: ScheduleFailure };

export type ScheduleInput = {
  openWeekDays: readonly DateString[];
  date: string;
  recipeId: string;
  plannedMeals: readonly PlannedMeal[];
  isInCatalogue: (recipeId: string) => boolean;
};

export function validateSchedule(input: ScheduleInput): ValidationResult {
  // BR1: the date must be a real date inside the open week (REQ-05).
  if (!isValidDate(input.date) || !input.openWeekDays.includes(input.date)) {
    return { ok: false, reason: "date-outside-week" };
  }
  // BR2: the recipe must be in the catalogue (REQ-06).
  if (!input.isInCatalogue(input.recipeId)) {
    return { ok: false, reason: "recipe-not-in-catalogue" };
  }
  // Same recipe twice on one day is refused (REQ-09); other days stay allowed (REQ-10).
  const duplicate = input.plannedMeals.some(
    (m) => m.date === input.date && m.recipeId === input.recipeId,
  );
  if (duplicate) return { ok: false, reason: "duplicate-on-day" };
  return { ok: true };
}
