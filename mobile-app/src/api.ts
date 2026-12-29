import { Client, cacheExchange, fetchExchange } from 'urql';

export interface PlannedMeal { id: string; date: string; recipeId: string; recipeFound: boolean; recipeName: string | null }
export interface Day { date: string; meals: PlannedMeal[] }
export interface Week { week: string; startDate: string; endDate: string; days: Day[] }
export interface Step { position: number; text: string }
export interface Recipe { id: string; name: string; category: string; yield: string; ingredients: string[]; steps: Step[]; source: string | null }
export interface RecipeSummary { id: string; name: string; category: string | null }
export type Outcome = 'SAVED' | 'ALREADY_PLANNED' | 'DATE_OUTSIDE_WEEK' | 'RECIPE_NOT_IN_CATALOGUE' | 'SAVE_FAILED';
export interface PlanMealResult { outcome: Outcome; plannedMeal: PlannedMeal | null }
export type MoveOutcome = 'MOVED' | 'ALREADY_PLANNED' | 'NOT_FOUND' | 'SAVE_FAILED';
export type RemoveOutcome = 'REMOVED' | 'NOT_FOUND' | 'SAVE_FAILED';
export interface MoveMealResult { outcome: MoveOutcome; plannedMeal: PlannedMeal | null }
export interface PlanMealInput { week: string; date: string; recipeId: string }

/** The only thing the screens know about the server. The app keeps no durable copy of the plan (AD-15). */
export interface PlannerApi {
  week(week: string): Promise<Week>;
  recipes(): Promise<RecipeSummary[]>;
  /** Null when the catalogue has no such recipe (E01-REQ-15). Throws when the server cannot be reached. */
  recipe(id: string): Promise<Recipe | null>;
  planMeal(input: PlanMealInput): Promise<PlanMealResult>;
  /** Changes only the date of one planned meal. Never throws: a failure is SAVE_FAILED and the plan is as it was. */
  moveMeal(input: { id: string; date: string }): Promise<MoveMealResult>;
  removeMeal(id: string): Promise<RemoveOutcome>;
}

const WEEK = `query($week: String!){ week(week:$week){ week startDate endDate days { date meals { id date recipeId recipeFound recipeName } } } }`;
const RECIPES = `{ recipes { id name category } }`;
const RECIPE = `query($id: ID!){ recipe(id:$id){ id name category yield ingredients steps { position text } source } }`;
const PLAN = `mutation($input: PlanMealInput!){ planMeal(input:$input){ outcome plannedMeal { id date recipeId recipeFound recipeName } } }`;
const MOVE = `mutation($input: MoveMealInput!){ moveMeal(input:$input){ outcome plannedMeal { id date recipeId recipeFound recipeName } } }`;
const REMOVE = `mutation($id: ID!){ removeMeal(id:$id){ outcome } }`;

/** AD-16: at most `timeoutMs` for the BFF, headers and body together, then the call fails. urql's own abort signal still works. */
export function fetchWithTimeout(timeoutMs: number, base: typeof fetch = fetch): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const outer = init?.signal;
    if (outer) {
      if (outer.aborted) controller.abort();
      else outer.addEventListener('abort', () => controller.abort(), { once: true });
    }
    // The timer is cleared only if the call itself fails; after a normal answer it runs out harmlessly, so a stalled body is still cut off.
    return base(input, { ...init, signal: controller.signal }).catch(e => { clearTimeout(timer); throw e; });
  };
}

export function createUrqlApi(url: string, timeoutMs = 10000, fetchImpl?: typeof fetch): PlannerApi {
  const client = new Client({
    url,
    exchanges: [cacheExchange, fetchExchange],
    requestPolicy: 'network-only', // the plan must always come from the server (AD-15)
    fetch: fetchImpl ?? fetchWithTimeout(timeoutMs),
  });
  return {
    async week(week) {
      const r = await client.query(WEEK, { week }).toPromise();
      if (r.error || !r.data) throw new Error(r.error?.message ?? 'No data');
      return r.data.week as Week;
    },
    async recipes() {
      const r = await client.query(RECIPES, {}).toPromise();
      if (r.error || !r.data) throw new Error(r.error?.message ?? 'No data');
      return r.data.recipes as RecipeSummary[];
    },
    async recipe(id) {
      const r = await client.query(RECIPE, { id }).toPromise();
      if (r.error || !r.data) throw new Error(r.error?.message ?? 'No data');
      return (r.data.recipe as Recipe | null) ?? null;
    },
    async planMeal(input) {
      try {
        const r = await client.mutation(PLAN, { input }).toPromise();
        if (r.error || !r.data) return { outcome: 'SAVE_FAILED', plannedMeal: null };
        return r.data.planMeal as PlanMealResult;
      } catch {
        return { outcome: 'SAVE_FAILED', plannedMeal: null };
      }
    },
    async moveMeal(input) {
      try {
        const r = await client.mutation(MOVE, { input }).toPromise();
        if (r.error || !r.data) return { outcome: 'SAVE_FAILED', plannedMeal: null };
        return r.data.moveMeal as MoveMealResult;
      } catch {
        return { outcome: 'SAVE_FAILED', plannedMeal: null };
      }
    },
    async removeMeal(id) {
      try {
        const r = await client.mutation(REMOVE, { id }).toPromise();
        if (r.error || !r.data) return 'SAVE_FAILED';
        return r.data.removeMeal.outcome as RemoveOutcome;
      } catch {
        return 'SAVE_FAILED';
      }
    },
  };
}
