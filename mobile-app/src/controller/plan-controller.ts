// Plan controller (AD-3, AD-5, AD-6): save-once guard, validate-then-store, and a
// typed result for every outcome. It renders nothing and knows no English text.
// It writes first and changes what the screen can show only after the write
// resolves, so a failed save is never shown as saved (INV-3).

import type { DateString } from '../domain/dates';
import { PlannedMeal, RejectReason, validateNewMeal } from '../domain/validation';
import type { PlanStore } from '../storage/plan-store';

export type SaveFailure = RejectReason | 'save-in-progress' | 'save-failed';

export type SaveResult = { ok: true; meal: PlannedMeal } | { ok: false; reason: SaveFailure };

export type LoadResult = { ok: true } | { ok: false; reason: 'storage-unavailable' };

export interface SaveRequest {
  /** Any date inside the week that is open on screen. */
  openWeek: DateString;
  date: string;
  recipeId: string;
}

export interface PlanControllerDeps {
  store: PlanStore;
  isKnownRecipe: (recipeId: string) => boolean;
  /** Unique, opaque id for a new planned meal. Never derived from recipe or date. */
  newId: () => string;
}

export interface PlanController {
  load(): Promise<LoadResult>;
  getMeals(): readonly PlannedMeal[];
  saveMeal(request: SaveRequest): Promise<SaveResult>;
  subscribe(listener: () => void): () => void;
}

export function createPlanController(deps: PlanControllerDeps): PlanController {
  const { store, isKnownRecipe, newId } = deps;
  let meals: readonly PlannedMeal[] = [];
  let saving = false;
  const listeners = new Set<() => void>();

  const publish = (next: readonly PlannedMeal[]) => {
    meals = next;
    listeners.forEach((listener) => listener());
  };

  return {
    async load() {
      try {
        publish(await store.load());
        return { ok: true };
      } catch {
        publish([]);
        return { ok: false, reason: 'storage-unavailable' };
      }
    },

    getMeals: () => meals,

    async saveMeal(request) {
      // Second guard against a fast double press; the Save button is the first (REQ-11).
      if (saving) return { ok: false, reason: 'save-in-progress' };
      saving = true;
      try {
        const verdict = validateNewMeal({
          openWeek: request.openWeek,
          date: request.date,
          recipeId: request.recipeId,
          plannedMeals: meals,
          isKnownRecipe,
        });
        if (!verdict.ok) return { ok: false, reason: verdict.reason };

        const meal: PlannedMeal = { id: newId(), date: request.date, recipeId: request.recipeId };
        try {
          await store.save([...meals, meal]);
        } catch {
          return { ok: false, reason: 'save-failed' };
        }
        publish([...meals, meal]);
        return { ok: true, meal };
      } finally {
        saving = false;
      }
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
