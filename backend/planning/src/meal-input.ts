import { datesOfWeek, MEAL_SLOTS } from "@meal-planner/shared";
import type { NewMeal } from "./store.ts";

const UUID_FORM = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Signals that the user app sent a meal that cannot be planned. The message tells the user why. */
export class InvalidMealError extends Error {
  /**
   * @param reason A sentence that tells the user what is wrong.
   */
  constructor(reason: string) {
    super(`${reason} The meal is not saved.`);
    this.name = "InvalidMealError";
  }
}

/**
 * Checks everything about a new meal that does not need the recipe catalogue.
 *
 * @param plannerId The id of the planner.
 * @param week The ISO year-week that is open in the user app.
 * @param mealId The id that the user app made for this meal.
 * @param content The content of the request, which can have any form.
 * @returns The meal, with the state "chosen" because the planner adds it directly.
 * @throws InvalidWeekError when the week does not exist.
 * @throws InvalidMealError when the id, the date, the slot or the recipe is missing or wrong.
 */
export function readNewMeal(plannerId: string, week: string, mealId: string, content: unknown): NewMeal {
  const dates = datesOfWeek(week);
  if (!UUID_FORM.test(mealId)) {
    throw new InvalidMealError("The meal id must be a UUID in lower case.");
  }
  const { date, slot, recipeId } = (content ?? {}) as { date?: unknown; slot?: unknown; recipeId?: unknown };
  if (typeof recipeId !== "string" || recipeId === "") {
    throw new InvalidMealError("Choose a recipe.");
  }
  if (typeof date !== "string" || date === "") {
    throw new InvalidMealError("Choose a date.");
  }
  if (!dates.includes(date)) {
    throw new InvalidMealError(`The date ${date} is not in week ${week}. Use a date from ${dates[0]} to ${dates[6]}.`);
  }
  const chosenSlot = MEAL_SLOTS.find((mealSlot) => mealSlot === slot);
  if (!chosenSlot) {
    throw new InvalidMealError("Choose a meal slot: breakfast, lunch or dinner.");
  }
  return { id: mealId, plannerId, week, date, slot: chosenSlot, recipeId, state: "chosen" };
}
