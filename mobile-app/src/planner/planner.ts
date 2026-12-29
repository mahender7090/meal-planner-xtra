import type { Planner, PlanStore, RecipeCatalogue } from "../domain/types";

// The only caller of PlanStore writes.
// schedule: recipe in catalogue, date in week, duplicate, save (the duplicate check runs in the store's write queue, AD-6).
// move: date in week, duplicate, save. remove: delete.

function randomUuid(): string {
  // AD-3: id is a UUID generated at save. No extra dependency: the id only has to be unique on this device.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function createPlanner(
  store: PlanStore,
  catalogue: RecipeCatalogue,
  newId: () => string = randomUuid,
): Planner {
  return {
    async schedule(week, date, recipeId, opts) {
      if (!catalogue.get(recipeId)) return { ok: false, reason: "recipe-not-in-catalogue" };
      if (!week.days.includes(date)) return { ok: false, reason: "date-outside-week" };
      const meal = { id: newId(), date, recipeId };
      try {
        const outcome = await store.add(meal, { unlessDuplicate: !opts?.confirmDuplicate });
        if (!outcome.done) return { ok: false, reason: "duplicate", existing: outcome.existing };
      } catch {
        return { ok: false, reason: "save-failed" };
      }
      return { ok: true, meal };
    },

    async move(week, mealId, date, opts) {
      if (!week.days.includes(date)) return { ok: false, reason: "date-outside-week" };
      try {
        const outcome = await store.move(mealId, date, { unlessDuplicate: !opts?.confirmDuplicate });
        if (!outcome.done) return { ok: false, reason: "duplicate", existing: outcome.existing };
      } catch {
        return { ok: false, reason: "save-failed" };
      }
      return { ok: true };
    },

    async remove(mealId) {
      try {
        await store.remove(mealId);
      } catch {
        return { ok: false, reason: "save-failed" };
      }
      return { ok: true };
    },
  };
}
