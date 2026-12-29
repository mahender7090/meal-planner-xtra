// Storage adapter. Keeps only planned meals: { id, date, recipeId }. No recipe text is stored.

export const STORAGE_KEY = 'xtra-meal-planner.v1';

/** Browsers that block site data throw on the first access of localStorage. Saving then fails with the normal save-failed message. */
function defaultStorage() {
  try {
    return globalThis.localStorage ?? blocked;
  } catch {
    return blocked;
  }
}
const blocked = {
  getItem: () => null,
  setItem() { throw new Error('Storage is blocked'); },
};

export function createLocalStore(storage = defaultStorage(), key = STORAGE_KEY) {
  return {
    /** Returns the saved meals. Unreadable data counts as an empty plan. */
    load() {
      let raw;
      try {
        raw = storage.getItem(key);
      } catch {
        return [];
      }
      if (!raw) return [];
      try {
        const data = JSON.parse(raw);
        if (!Array.isArray(data)) return [];
        return data.filter((m) => m && typeof m.id === 'string' && typeof m.date === 'string' && typeof m.recipeId === 'string');
      } catch {
        return [];
      }
    },
    /** Throws when the data cannot be stored. */
    save(meals) {
      storage.setItem(key, JSON.stringify(meals));
    },
  };
}
