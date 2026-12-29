// The only code that calls the backend (/v1). Passes backend errors on unchanged (AD-10).
export class BackendError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export interface BackendWeek {
  week: string;
  dates: string[];
  previousWeek: string;
  nextWeek: string;
  plannedMeals: { id: string; date: string; recipeId: string }[];
}
export interface BackendRecipeSummary { id: string; name: string; category: string; yield: string }
export interface BackendRecipe extends BackendRecipeSummary { ingredients: string[]; steps: string[] }

export function createBackendClient(baseUrl: string, log: (line: string) => void = console.error, timeoutMs = 5000) {
  async function call<T>(path: string, init?: RequestInit): Promise<T> {
    const unavailable = () => new BackendError("BACKEND_UNAVAILABLE", "Couldn't reach the planner. Try again.");
    let res: Response;
    let text: string;
    try {
      res = await fetch(baseUrl + path, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      text = await res.text(); // body read stays inside the timeout and the mapping
    } catch {
      log(`${new Date().toISOString()} backend unreachable ${init?.method ?? "GET"} ${path.split("?")[0]}`);
      throw unavailable();
    }
    let json: any;
    try { json = text ? JSON.parse(text) : undefined; } catch { json = undefined; }
    if (!res.ok) {
      log(`${new Date().toISOString()} backend error ${res.status} ${path.split("?")[0]}`);
      if (json?.error?.code) throw new BackendError(json.error.code, json.error.message);
      throw unavailable();
    }
    if (json === undefined) {
      log(`${new Date().toISOString()} backend sent an unreadable body ${path.split("?")[0]}`);
      throw unavailable();
    }
    return json as T;
  }

  const post = (path: string, body: unknown) =>
    call(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

  return {
    week: (id: string) => call<BackendWeek>(`/v1/weeks/${encodeURIComponent(id)}`),
    weekContaining: (date: string) => call<BackendWeek>(`/v1/weeks?date=${encodeURIComponent(date)}`),
    recipes: () => call<BackendRecipeSummary[]>("/v1/recipes"),
    recipe: async (id: string) => {
      try { return await call<BackendRecipe>(`/v1/recipes/${encodeURIComponent(id)}`); }
      catch (e) { if (e instanceof BackendError && e.code === "RECIPE_NOT_FOUND") return null; throw e; }
    },
    addPlannedMeal: (input: { week: string; date: string; recipeId: string; idempotencyKey: string }) =>
      post("/v1/planned-meals", input) as Promise<{ id: string; date: string; recipeId: string }>,
  };
}
export type BackendClient = ReturnType<typeof createBackendClient>;
