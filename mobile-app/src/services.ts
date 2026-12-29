import { createCatalogue } from "./catalogue/catalogue";
import { createCalendar } from "./domain/calendar";
import type { Calendar, Planner, PlanStore, RecipeCatalogue } from "./domain/types";
import { createPlanner } from "./planner/planner";
import { createPlanStore } from "./store/planStore";
import type { StorageAdapter } from "./store/storage";

export interface Services {
  calendar: Calendar;
  catalogue: RecipeCatalogue;
  store: PlanStore;
  planner: Planner;
}

export function createServices(adapter: StorageAdapter, options: { clock?: () => Date; newId?: () => string } = {}): Services {
  const calendar = createCalendar(options.clock);
  const catalogue = createCatalogue();
  const store = createPlanStore(adapter);
  const planner = createPlanner(store, catalogue, options.newId);
  return { calendar, catalogue, store, planner };
}
