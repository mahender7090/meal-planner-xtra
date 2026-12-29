// PlanStore hides storage behind a small interface (AD-3).
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PlannedMeal } from "../domain/validation";

export interface PlanStore {
  load(): Promise<PlannedMeal[]>;
  save(meals: readonly PlannedMeal[]): Promise<void>;
}

export const PLAN_STORAGE_KEY = "meal-planner:plan";
const PLAN_VERSION = 1;

type PlanDocument = { version: number; meals: PlannedMeal[] };

function isPlannedMeal(value: unknown): value is PlannedMeal {
  const m = value as Partial<PlannedMeal> | null;
  return (
    !!m &&
    typeof m.id === "string" &&
    typeof m.date === "string" &&
    typeof m.recipeId === "string"
  );
}

export class AsyncStoragePlanStore implements PlanStore {
  async load(): Promise<PlannedMeal[]> {
    const raw = await AsyncStorage.getItem(PLAN_STORAGE_KEY);
    if (raw === null) return [];
    const doc = JSON.parse(raw) as PlanDocument;
    if (doc.version !== PLAN_VERSION || !Array.isArray(doc.meals)) {
      throw new Error("Unreadable plan document");
    }
    return doc.meals.filter(isPlannedMeal).map((m) => ({ id: m.id, date: m.date, recipeId: m.recipeId }));
  }

  async save(meals: readonly PlannedMeal[]): Promise<void> {
    const doc: PlanDocument = {
      version: PLAN_VERSION,
      meals: meals.map((m) => ({ id: m.id, date: m.date, recipeId: m.recipeId })),
    };
    await AsyncStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(doc));
  }
}
