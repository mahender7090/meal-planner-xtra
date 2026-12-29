import type { IsoDate, PlannedMeal, PlanStore, WriteOutcome, Week } from "../domain/types";
import type { StorageAdapter } from "./storage";

// Data schema from the architecture: one document under one key.
export const PLAN_KEY = "mealplanner.plan";
const VERSION = 1;

interface PlanDocument {
  version: number;
  meals: PlannedMeal[];
}

export class PlanReadError extends Error {}

function parseDocument(raw: string | null): PlanDocument {
  if (raw === null) return { version: VERSION, meals: [] }; // absent key = empty plan
  let doc: unknown;
  try {
    doc = JSON.parse(raw);
  } catch {
    throw new PlanReadError("The saved plan could not be read.");
  }
  const candidate = doc as Partial<PlanDocument>;
  // Unknown version: a read failure. Never overwrite a document we do not understand.
  if (candidate?.version !== VERSION || !Array.isArray(candidate.meals)) {
    throw new PlanReadError("The saved plan has an unknown format.");
  }
  // INV-1 / AD-3: keep exactly id, date and recipeId.
  return {
    version: VERSION,
    meals: candidate.meals.map(({ id, date, recipeId }) => ({ id, date, recipeId })),
  };
}

export function createPlanStore(adapter: StorageAdapter): PlanStore {
  let meals: PlannedMeal[] | null = null; // in memory; updated only after a write succeeds (AD-5)
  let queue: Promise<unknown> = Promise.resolve(); // AD-6: writes run one at a time

  async function load(): Promise<PlannedMeal[]> {
    if (meals === null) {
      meals = parseDocument(await adapter.getItem(PLAN_KEY)).meals;
    }
    return meals;
  }

  async function persist(next: PlannedMeal[]): Promise<void> {
    await adapter.setItem(PLAN_KEY, JSON.stringify({ version: VERSION, meals: next }));
    meals = next; // only after setItem succeeded
  }

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(task, task);
    queue = run.catch(() => undefined);
    return run;
  }

  const isDuplicate = (all: PlannedMeal[], recipeId: string, date: IsoDate, exceptId?: string) =>
    all.find((meal) => meal.id !== exceptId && meal.recipeId === recipeId && meal.date === date);

  return {
    async list(week: Week) {
      await queue; // reads see every earlier write
      const current = await load();
      return current.filter((meal) => week.days.includes(meal.date)).map((meal) => ({ ...meal }));
    },
    add(meal: PlannedMeal, opts) {
      return enqueue<WriteOutcome>(async () => {
        const current = await load();
        if (opts?.unlessDuplicate) {
          const existing = isDuplicate(current, meal.recipeId, meal.date);
          if (existing) return { done: false, existing: { ...existing } };
        }
        await persist([...current, { id: meal.id, date: meal.date, recipeId: meal.recipeId }]);
        return { done: true };
      });
    },
    move(id: string, date: IsoDate, opts) {
      return enqueue<WriteOutcome>(async () => {
        const current = await load();
        const moving = current.find((meal) => meal.id === id);
        if (!moving) throw new Error(`No planned meal with id ${id}`);
        if (opts?.unlessDuplicate) {
          const existing = isDuplicate(current, moving.recipeId, date, id);
          if (existing) return { done: false, existing: { ...existing } };
        }
        await persist(current.map((meal) => (meal.id === id ? { ...meal, date } : meal)));
        return { done: true };
      });
    },
    remove(id: string) {
      return enqueue(async () => {
        const current = await load();
        await persist(current.filter((meal) => meal.id !== id));
      });
    },
  };
}
