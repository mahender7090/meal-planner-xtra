import type { Catalogue } from "./catalogue.js";
import type { PlannedMeal, Slot } from "./store.js";
import { SLOTS } from "./store.js";
import { parseDate, type Week } from "./weeks.js";

export interface RuleError {
  code: string;
  params?: Record<string, unknown>;
}

export interface MealInput {
  recipeId: string;
  date: string;
  slot?: string | null;
  confirmed?: boolean;
}

export type Validation = { ok: true } | { ok: false; errors: RuleError[] } | { ok: false; needsConfirmation: "SAME_RECIPE_SAME_DATE" };

export const SNACK_LIMIT = 3;

/** One shared rule function (Seam 3). Order follows the epic tech design; first failure wins. */
export function validateMeal(
  week: Week,
  input: MealInput,
  existing: PlannedMeal[],
  catalogue: Catalogue,
): Validation {
  const fail = (code: string, params?: Record<string, unknown>): Validation => ({ ok: false, errors: [{ code, params }] });

  if (!parseDate(input.date)) return fail("INVALID_DATE");
  if (input.date < week.startDate || input.date > week.endDate) {
    return fail("DATE_OUTSIDE_WEEK", { startDate: week.startDate, endDate: week.endDate });
  }
  if (!catalogue.has(input.recipeId)) return fail("RECIPE_NOT_FOUND");
  if (!input.slot || !SLOTS.includes(input.slot as Slot)) return fail("SLOT_REQUIRED");

  const sameDay = existing.filter((m) => m.date === input.date);
  if (input.slot === "snack" && sameDay.filter((m) => m.slot === "snack").length >= SNACK_LIMIT) {
    return fail("SNACK_LIMIT_REACHED", { limit: SNACK_LIMIT });
  }
  if (!input.confirmed && sameDay.some((m) => m.recipeId === input.recipeId)) {
    return { ok: false, needsConfirmation: "SAME_RECIPE_SAME_DATE" };
  }
  return { ok: true };
}
