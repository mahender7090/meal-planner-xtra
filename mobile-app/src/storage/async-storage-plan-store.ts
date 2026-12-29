import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PlannedMeal } from '../domain/validation';
import type { PlanStore } from './plan-store';

export const PLAN_STORAGE_KEY = 'meal-planner.plan';
const DOCUMENT_VERSION = 1;

interface PlanDocument {
  version: number;
  meals: PlannedMeal[];
}

function isPlannedMeal(value: unknown): value is PlannedMeal {
  if (typeof value !== 'object' || value === null) return false;
  const m = value as Record<string, unknown>;
  return typeof m.id === 'string' && typeof m.date === 'string' && typeof m.recipeId === 'string';
}

/** One AsyncStorage key holding one versioned JSON document (AD-3). */
export class AsyncStoragePlanStore implements PlanStore {
  constructor(private readonly key: string = PLAN_STORAGE_KEY) {}

  async load(): Promise<PlannedMeal[]> {
    const raw = await AsyncStorage.getItem(this.key);
    if (raw === null) return [];

    const doc = JSON.parse(raw) as Partial<PlanDocument>;
    if (doc.version !== DOCUMENT_VERSION || !Array.isArray(doc.meals)) {
      throw new Error('Unreadable plan document');
    }
    // Keep only what the plan owns: id, date, recipeId.
    return doc.meals.filter(isPlannedMeal).map((m) => ({ id: m.id, date: m.date, recipeId: m.recipeId }));
  }

  async save(meals: readonly PlannedMeal[]): Promise<void> {
    const doc: PlanDocument = {
      version: DOCUMENT_VERSION,
      meals: meals.map((m) => ({ id: m.id, date: m.date, recipeId: m.recipeId })),
    };
    await AsyncStorage.setItem(this.key, JSON.stringify(doc));
  }
}
