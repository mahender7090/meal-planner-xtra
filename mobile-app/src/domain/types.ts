// Seam contracts from arch-epic-plan-my-week.md ("Story seam contracts").

export type IsoDate = string; // "YYYY-MM-DD", Brussels calendar date, no time, no zone
export type WeekId = string; // "2026-W53" (ISO year-week)

/** INV-1 / AD-3: the stored meal holds exactly these three fields. */
export interface PlannedMeal {
  id: string;
  date: IsoDate;
  recipeId: string; // the recipe "@id"
}

/** Monday..Sunday, 7 days. */
export interface Week {
  id: WeekId;
  start: IsoDate;
  end: IsoDate;
  days: IsoDate[];
}

export interface Calendar {
  today(): IsoDate;
  weekOf(date: IsoDate): Week;
  shift(week: Week, weeks: -1 | 1): Week;
}

export interface RecipeSummary {
  id: string;
  name: string;
  category: string;
}

export interface Recipe extends RecipeSummary {
  yield: string;
  ingredients: string[];
  steps: string[];
  basedOn?: string; // display text only (INV-5)
}

export interface RecipeCatalogue {
  list(): RecipeSummary[];
  get(id: string): Recipe | undefined;
}

/** Result of a write that can be refused because the same recipe is already on the target day. */
export type WriteOutcome = { done: true } | { done: false; existing: PlannedMeal };

export interface PlanStore {
  list(week: Week): Promise<PlannedMeal[]>;
  /** Rejects on failure and changes nothing. With `unlessDuplicate`, the check runs inside the write queue (AD-6). */
  add(meal: PlannedMeal, opts?: { unlessDuplicate?: boolean }): Promise<WriteOutcome>;
  /** Changes only this meal's date; it keeps its identity. Rejects if the meal does not exist. */
  move(id: string, date: IsoDate, opts?: { unlessDuplicate?: boolean }): Promise<WriteOutcome>;
  /** Deletes only this meal. */
  remove(id: string): Promise<void>;
}

export type SaveResult =
  | { ok: true; meal: PlannedMeal }
  | { ok: false; reason: "date-outside-week" | "recipe-not-in-catalogue" | "save-failed" }
  | { ok: false; reason: "duplicate"; existing: PlannedMeal }; // S3: ask the customer first

export type MoveResult =
  | { ok: true }
  | { ok: false; reason: "date-outside-week" | "save-failed" }
  | { ok: false; reason: "duplicate"; existing: PlannedMeal }; // S4 uses the S3 question

export type RemoveResult = { ok: true } | { ok: false; reason: "save-failed" };

export interface Planner {
  schedule(
    week: Week,
    date: IsoDate,
    recipeId: string,
    opts?: { confirmDuplicate?: boolean },
  ): Promise<SaveResult>;
  move(week: Week, mealId: string, date: IsoDate, opts?: { confirmDuplicate?: boolean }): Promise<MoveResult>;
  remove(mealId: string): Promise<RemoveResult>;
}
