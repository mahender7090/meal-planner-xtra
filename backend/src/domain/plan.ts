// Plan rules INV-1, INV-2, INV-4, INV-5. No Express, no SQL: storage and catalogue are injected.
import { isValidDate, isValidWeek, weekInfo, weekOfDate } from "./week.ts";

export class DomainError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export interface PlannedMeal {
  id: string;
  date: string;
  recipeId: string;
}

export interface ScheduleInput {
  week: string;
  date: string;
  recipeId: string;
  idempotencyKey: string;
}

export interface PlanStore {
  listPlannedMeals(week: string): PlannedMeal[];
  /** One transaction. Returns the existing meal when the key was already used. */
  insertPlannedMeal(week: string, meal: PlannedMeal, key: string): { meal: PlannedMeal; created: boolean };
  findByKey(key: string): (PlannedMeal & { week: string }) | undefined;
}

export interface RecipeLookup {
  has(recipeId: string): boolean;
}

export function createPlanner(store: PlanStore, recipes: RecipeLookup, newId: () => string) {
  return {
    getWeek(week: string) {
      if (!isValidWeek(week)) throw new DomainError("INVALID_WEEK", "That week isn't valid.", 400);
      return { ...weekInfo(week), plannedMeals: store.listPlannedMeals(week) };
    },

    getWeekContaining(date: string) {
      if (!isValidDate(date)) throw new DomainError("INVALID_DATE", "That date isn't valid.", 400);
      return this.getWeek(weekOfDate(date));
    },

    schedule(input: ScheduleInput): { meal: PlannedMeal; created: boolean } {
      const { week, date, recipeId, idempotencyKey } = input;
      if (typeof idempotencyKey !== "string" || idempotencyKey.trim() === "")
        throw new DomainError("INVALID_REQUEST", "Something went wrong. Please try again.", 400);
      if (!isValidWeek(week)) throw new DomainError("INVALID_WEEK", "That week isn't valid.", 400);
      if (typeof date !== "string" || !isValidDate(date))
        throw new DomainError("INVALID_DATE", "That date isn't valid.", 400);
      if (typeof recipeId !== "string" || recipeId === "")
        throw new DomainError("INVALID_REQUEST", "Something went wrong. Please try again.", 400);

      // A retry of the same action resolves to the same result (E01-REQ-07).
      const prior = store.findByKey(idempotencyKey);
      if (prior) {
        if (prior.week !== week || prior.date !== date || prior.recipeId !== recipeId)
          throw new DomainError("IDEMPOTENCY_KEY_REUSED", "That request was already used for a different meal.", 409);
        return { meal: { id: prior.id, date: prior.date, recipeId: prior.recipeId }, created: false };
      }

      if (!weekInfo(week).dates.includes(date)) // INV-1
        throw new DomainError("DATE_OUTSIDE_WEEK", "That day isn't in the week you're planning.", 422);
      if (!recipes.has(recipeId)) // INV-2
        throw new DomainError("RECIPE_NOT_FOUND", "This recipe isn't available any more.", 422);

      return store.insertPlannedMeal(week, { id: newId(), date, recipeId }, idempotencyKey);
    },
  };
}
