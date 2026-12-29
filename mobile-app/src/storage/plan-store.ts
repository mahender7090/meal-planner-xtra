// PlanStore (AD-3): reads and writes the one plan document. It holds planned
// meals only (id, date, recipeId) and never any recipe details (INV-1).

import type { PlannedMeal } from '../domain/validation';

export interface PlanStore {
  /** Resolves with every saved planned meal. An empty plan resolves with []. */
  load(): Promise<PlannedMeal[]>;
  /** Replaces the whole plan. Rejects when the write fails. */
  save(meals: readonly PlannedMeal[]): Promise<void>;
}

export class InMemoryPlanStore implements PlanStore {
  private meals: PlannedMeal[];

  constructor(initial: readonly PlannedMeal[] = []) {
    this.meals = [...initial];
  }

  async load(): Promise<PlannedMeal[]> {
    return [...this.meals];
  }

  async save(meals: readonly PlannedMeal[]): Promise<void> {
    this.meals = [...meals];
  }
}
