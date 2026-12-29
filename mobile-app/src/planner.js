import { isInWeek, mondayOf, parseDate } from './week.js';

export const ERRORS = {
  DATE_OUTSIDE_WEEK: 'date-outside-week',
  UNKNOWN_RECIPE: 'unknown-recipe',
  SAVE_FAILED: 'save-failed',
  UNKNOWN_MEAL: 'unknown-meal',
};

export const MESSAGES = {
  [ERRORS.DATE_OUTSIDE_WEEK]: 'That day is not in this week.',
  [ERRORS.UNKNOWN_RECIPE]: 'That recipe is not in the recipe list.',
  [ERRORS.SAVE_FAILED]: "We couldn't save this meal. Your plan has not changed. Try again.",
  [ERRORS.UNKNOWN_MEAL]: 'That meal is no longer in your plan.',
};

/** Shown when a move, removal or undo cannot be saved (E02-REQ-11). */
export const CHANGE_FAILED_MESSAGE = "We couldn't save this change. Your plan has not changed. Try again.";

let counter = 0;
function defaultId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  counter += 1;
  return `meal-${Date.now()}-${counter}`;
}

/**
 * The planner. `catalogue` is a list of recipes ({ id, name, ... }); `store` has load() and save().
 * The saved plan changes only after the store accepted the write.
 */
export function createPlanner({ catalogue, store, newId = defaultId }) {
  const recipeIds = new Set(catalogue.map((r) => r.id));
  let meals = store.load();

  return {
    /** All saved meals of the week that starts on `monday`, in the order they were added. */
    mealsOfWeek(monday) {
      return meals.filter((m) => isInWeek(m.date, monday));
    },
    mealsOnDay(date) {
      return meals.filter((m) => m.date === date);
    },
    find(id) {
      return meals.find((m) => m.id === id) ?? null;
    },
    all() {
      return [...meals];
    },
    /**
     * Schedules a recipe on a date of the open week (BR1, BR2, BR4, BR5).
     * Returns { ok: true, meal } or { ok: false, code, message }. A failed call leaves the plan unchanged.
     */
    schedule({ date, recipeId }, openWeekMonday) {
      if (parseDate(date) === null || !isInWeek(date, openWeekMonday)) return fail(ERRORS.DATE_OUTSIDE_WEEK);
      if (!recipeIds.has(recipeId)) return fail(ERRORS.UNKNOWN_RECIPE);
      const meal = { id: newId(), date, recipeId };
      // Re-read the store so meals saved from another tab or window are kept.
      const next = [...store.load(), meal];
      try {
        store.save(next);
      } catch {
        return fail(ERRORS.SAVE_FAILED);
      }
      meals = next;
      return { ok: true, meal };
    },
    /**
     * Moves one meal to another day of its own week (E02-REQ-02, E02-REQ-04, INV-1, INV-6).
     * The meal keeps its id and recipe and goes to the end of the target day's list.
     * Choosing the day it is already on changes nothing and returns { ok: true, changed: false }.
     */
    move(id, date) {
      const current = store.load();
      const meal = current.find((m) => m.id === id);
      if (!meal) return stale(current, fail(ERRORS.UNKNOWN_MEAL));
      if (parseDate(date) === null || !isInWeek(date, mondayOf(meal.date))) return fail(ERRORS.DATE_OUTSIDE_WEEK);
      if (date === meal.date) return stale(current, { ok: true, changed: false, meal });
      const moved = { ...meal, date };
      return commit([...current.filter((m) => m.id !== id), moved], { changed: true, meal: moved });
    },
    /** Removes one meal at once (E02-REQ-06). Returns the meal and its place so that restore() can put it back. */
    remove(id) {
      const current = store.load();
      const index = current.findIndex((m) => m.id === id);
      if (index === -1) return stale(current, fail(ERRORS.UNKNOWN_MEAL));
      const [meal] = current.slice(index, index + 1);
      return commit(current.filter((m) => m.id !== id), { meal, index });
    },
    /** Puts a removed meal back with its id, date, recipe and place in the list (E02-REQ-07). */
    restore(meal, index) {
      const current = store.load();
      if (current.some((m) => m.id === meal.id)) return stale(current, { ok: true, meal });
      const next = [...current];
      next.splice(Math.min(Math.max(index, 0), next.length), 0, meal);
      return commit(next, { meal });
    },
  };

  /** The store differs from what this tab shows (another tab changed it): show what is really saved. */
  function stale(current, result) {
    meals = current;
    return result;
  }

  /** Saves a whole new list; the visible plan changes only after the store accepted it. */
  function commit(next, result) {
    try {
      store.save(next);
    } catch {
      return fail(ERRORS.SAVE_FAILED, CHANGE_FAILED_MESSAGE);
    }
    meals = next;
    return { ok: true, ...result };
  }
}

function fail(code, message = MESSAGES[code]) {
  return { ok: false, code, message };
}
