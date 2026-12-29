export interface BackendMeal { id: string; date: string; slot: string; recipeId: string }
export interface BackendWeek {
  id: string; startDate: string; endDate: string; previousWeekId: string; nextWeekId: string;
  meals: BackendMeal[];
}
export interface BackendRecipe {
  id: string; name: string; category: string | null; yield: string | null;
  ingredients: string[]; steps: string[]; source: string | null;
}
export interface RuleError { code: string; params?: Record<string, unknown> }
export type ChangeResult =
  | { status: "saved"; meal: BackendMeal }
  | { status: "removed"; mealId: string }
  | { status: "needs-confirmation"; reason: string }
  | { status: "rejected" | "failed"; errors: RuleError[] };
export type AddResult =
  | { status: "saved"; meal: BackendMeal }
  | { status: "needs-confirmation"; reason: string }
  | { status: "rejected" | "failed"; errors: RuleError[] };

export interface Backend {
  moveMeal(weekId: string, mealId: string, body: { date: string; slot: string; confirmed?: boolean | null }): Promise<ChangeResult>;
  removeMeal(weekId: string, mealId: string): Promise<ChangeResult>;
  restoreMeal(weekId: string, mealId: string, body: { recipeId: string; date: string; slot: string }): Promise<ChangeResult>;
  weekByDate(date: string): Promise<BackendWeek>;
  weekById(id: string): Promise<BackendWeek>;
  recipes(): Promise<{ id: string; name: string }[]>;
  recipe(id: string): Promise<BackendRecipe | null>;
  addMeal(weekId: string, body: { recipeId: string; date: string; slot?: string | null; confirmed?: boolean | null }): Promise<AddResult>;
}

export function httpBackend(baseUrl: string): Backend {
  const json = async (path: string, init?: RequestInit) => {
    const res = await fetch(baseUrl + path, { ...init, headers: init?.body ? { "content-type": "application/json" } : {} });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const ok = async <T>(path: string): Promise<T> => {
    const { status, body } = await json(path);
    if (status !== 200) throw new Error(`Backend ${path} failed: ${status} ${JSON.stringify(body)}`);
    return body as T;
  };
  const change = async (method: string, weekId: string, mealId: string, body?: object): Promise<ChangeResult> => {
    try {
      const { body: res } = await json(`/weeks/${encodeURIComponent(weekId)}/meals/${encodeURIComponent(mealId)}`, {
        method, body: body ? JSON.stringify(body) : undefined,
      });
      if (res && typeof res.status === "string") return res as ChangeResult;
    } catch { /* backend unreachable */ }
    return { status: "failed", errors: [{ code: "SAVE_FAILED" }] };
  };
  return {
    moveMeal: (w, m, b) => change("PATCH", w, m, b),
    removeMeal: (w, m) => change("DELETE", w, m),
    restoreMeal: (w, m, b) => change("PUT", w, m, b),
    weekByDate: (d) => ok(`/weeks/by-date/${encodeURIComponent(d)}`),
    weekById: (id) => ok(`/weeks/${encodeURIComponent(id)}`),
    recipes: () => ok("/recipes"),
    async recipe(id) {
      const { status, body } = await json(`/recipes/${encodeURIComponent(id)}`);
      if (status === 404) return null;
      if (status !== 200) throw new Error(`Backend recipe lookup failed: ${status}`);
      return body as BackendRecipe;
    },
    async addMeal(weekId, body) {
      const { status, body: res } = await json(`/weeks/${encodeURIComponent(weekId)}/meals`, {
        method: "POST", body: JSON.stringify(body),
      });
      if (res && typeof res.status === "string") return res as AddResult;
      return { status: "failed", errors: [{ code: "SAVE_FAILED" }] }; // e.g. backend unreachable body
    },
  };
}
