// Plan controller: save-once guard, validate then store, typed results (AD-3, AD-5, AD-6).
import type { DateString } from "../domain/dates";
import { PlannedMeal, ScheduleFailure, validateSchedule } from "../domain/validation";
import type { PlanStore } from "../storage/plan-store";

export type ScheduleResult =
  | { ok: true; meal: PlannedMeal }
  | { ok: false; reason: ScheduleFailure | "save-failed" | "save-in-progress" };

export type PlanControllerDeps = {
  store: PlanStore;
  isInCatalogue: (recipeId: string) => boolean;
  newId: () => string;
};

export class PlanController {
  private meals: PlannedMeal[] = [];
  private saving = false;

  constructor(private readonly deps: PlanControllerDeps) {}

  /** Reads the saved plan. Throws when storage cannot be read. */
  async load(): Promise<readonly PlannedMeal[]> {
    this.meals = await this.deps.store.load();
    return this.meals;
  }

  getMeals(): readonly PlannedMeal[] {
    return this.meals;
  }

  mealsOn(date: DateString): PlannedMeal[] {
    return this.meals.filter((m) => m.date === date);
  }

  async schedule(
    openWeekDays: readonly DateString[],
    date: string,
    recipeId: string,
  ): Promise<ScheduleResult> {
    // AD-6: a second save while one is in flight is ignored.
    if (this.saving) return { ok: false, reason: "save-in-progress" };
    this.saving = true;
    try {
      const check = validateSchedule({
        openWeekDays,
        date,
        recipeId,
        plannedMeals: this.meals,
        isInCatalogue: this.deps.isInCatalogue,
      });
      if (!check.ok) return { ok: false, reason: check.reason };

      const meal: PlannedMeal = { id: this.deps.newId(), date, recipeId };
      const next = [...this.meals, meal];
      try {
        // INV-3: write first, update what the screens see only after the write resolves.
        await this.deps.store.save(next);
      } catch {
        return { ok: false, reason: "save-failed" };
      }
      this.meals = next;
      return { ok: true, meal };
    } finally {
      this.saving = false;
    }
  }
}
