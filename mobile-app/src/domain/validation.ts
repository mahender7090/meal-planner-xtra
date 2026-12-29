// Business rules as pure functions (AD-5): BR1 date inside the open week,
// BR2 recipe in the catalogue, and no same recipe twice on one day (REQ-09).
// Screens map reason codes to English text; nothing here knows about the UI.

import { DateString, isDateInWeek } from './dates';

export interface PlannedMeal {
  id: string;
  date: DateString;
  recipeId: string;
}

export type RejectReason = 'date-outside-week' | 'recipe-not-in-catalogue' | 'duplicate-on-day';

export type ValidationResult = { ok: true } | { ok: false; reason: RejectReason };

export interface NewMealCandidate {
  /** Any date inside the open week. */
  openWeek: DateString;
  date: string;
  recipeId: string;
  plannedMeals: readonly PlannedMeal[];
  isKnownRecipe: (recipeId: string) => boolean;
}

export function validateNewMeal(candidate: NewMealCandidate): ValidationResult {
  const { openWeek, date, recipeId, plannedMeals, isKnownRecipe } = candidate;

  if (!isDateInWeek(date, openWeek)) return { ok: false, reason: 'date-outside-week' };
  if (!isKnownRecipe(recipeId)) return { ok: false, reason: 'recipe-not-in-catalogue' };
  if (plannedMeals.some((m) => m.date === date && m.recipeId === recipeId)) {
    return { ok: false, reason: 'duplicate-on-day' };
  }
  return { ok: true };
}
