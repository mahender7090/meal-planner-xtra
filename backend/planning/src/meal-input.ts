import { datesOfWeek, MEAL_SLOTS, type MealMove, type MealSlot } from "@meal-planner/shared";
import type { NewMeal } from "./store.ts";

const UUID_FORM = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Signals that the user app sent a meal or a move that cannot be planned. The message tells the user why. */
export class InvalidMealError extends Error {
  /**
   * @param reason A sentence that tells the user what is wrong.
   * @param result A sentence that tells the user what this means for the plan.
   */
  constructor(reason: string, result = "The meal is not saved.") {
    super(`${reason} ${result}`);
    this.name = "InvalidMealError";
  }
}

/**
 * Explains to the user which dates belong to the week.
 *
 * @param date The date that is not in the week.
 * @param week The ISO year-week that is open in the user app.
 * @param dates The seven dates of that week.
 * @returns The explanation.
 */
function dateNotInWeek(date: string, week: string, dates: string[]): string {
  return `The date ${date} is not in week ${week}. Use a date from ${dates[0]} to ${dates[6]}.`;
}

/**
 * Finds the meal slot that the user app sent.
 *
 * @param slot The value from the request, which can have any form.
 * @returns The slot, or undefined when the value is not one of the three slots.
 */
function readSlot(slot: unknown): MealSlot | undefined {
  return MEAL_SLOTS.find((mealSlot) => mealSlot === slot);
}

/**
 * Checks everything about a new meal that does not need the recipe catalogue.
 *
 * @param plannerId The id of the planner.
 * @param week The ISO year-week that is open in the user app.
 * @param mealId The id that the user app made for this meal.
 * @param content The content of the request, which can have any form.
 * @returns The meal. Its state is "chosen" when the user app sends no state.
 * @throws InvalidWeekError when the week does not exist.
 * @throws InvalidMealError when the id, the date, the slot or the recipe is missing or wrong, or when the state is wrong.
 */
export function readNewMeal(plannerId: string, week: string, mealId: string, content: unknown): NewMeal {
  const dates = datesOfWeek(week);
  if (!UUID_FORM.test(mealId)) {
    throw new InvalidMealError("The meal id must be a UUID in lower case.");
  }
  const { date, slot, recipeId, state = "chosen" } = (content ?? {}) as Record<string, unknown>;
  if (typeof recipeId !== "string" || recipeId === "") {
    throw new InvalidMealError("Choose a recipe.");
  }
  if (typeof date !== "string" || date === "") {
    throw new InvalidMealError("Choose a date.");
  }
  if (!dates.includes(date)) {
    throw new InvalidMealError(dateNotInWeek(date, week, dates));
  }
  const chosenSlot = readSlot(slot);
  if (!chosenSlot) {
    throw new InvalidMealError("Choose a meal slot: breakfast, lunch or dinner.");
  }
  // A suggested meal comes from another user, so the planner can only add proposed and chosen meals.
  if (state !== "proposed" && state !== "chosen") {
    throw new InvalidMealError("Add the meal as proposed or as chosen.");
  }
  return { id: mealId, plannerId, week, date, slot: chosenSlot, recipeId, state };
}

/**
 * Checks the new place of a planned meal.
 *
 * @param week The ISO year-week that is open in the user app.
 * @param content The content of the request, which can have any form.
 * @returns The new date, the new slot, or both.
 * @throws InvalidWeekError when the week does not exist.
 * @throws InvalidMealError when the date or the slot is wrong, or when both are missing.
 */
export function readMealMove(week: string, content: unknown): MealMove {
  const dates = datesOfWeek(week);
  const notMoved = "The meal is not moved.";
  const { date, slot } = (content ?? {}) as { date?: unknown; slot?: unknown };
  if (date === undefined && slot === undefined) {
    throw new InvalidMealError("Choose a new date or a new meal slot.", notMoved);
  }
  const move: MealMove = {};
  if (date !== undefined) {
    if (typeof date !== "string") {
      throw new InvalidMealError("Choose a date.", notMoved);
    }
    if (!dates.includes(date)) {
      throw new InvalidMealError(dateNotInWeek(date, week, dates), notMoved);
    }
    move.date = date;
  }
  if (slot !== undefined) {
    const newSlot = readSlot(slot);
    if (!newSlot) {
      throw new InvalidMealError("Choose a meal slot: breakfast, lunch or dinner.", notMoved);
    }
    move.slot = newSlot;
  }
  return move;
}
