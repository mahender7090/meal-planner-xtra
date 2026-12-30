import type { Config } from "./config.ts";

/** Shapes of the backend HTTP contract (initiative-store/.../arch-epic-plan-meals-on-a-week/contract.yaml). */
export type Outcome = "saved" | "alreadyPlanned" | "dateOutsideWeek" | "recipeNotInCatalogue" | "saveFailed";

export interface BackendPlannedMeal {
  id: string;
  date: string;
  recipeId: string;
  recipeFound: boolean;
  recipeName: string | null;
}
export interface BackendWeek {
  week: string;
  startDate: string;
  endDate: string;
  days: { date: string; meals: BackendPlannedMeal[] }[];
}
export interface BackendRecipeSummary { id: string; name: string; category?: string | null }
export interface BackendRecipe {
  id: string; name: string; category: string; yield: string;
  ingredients: string[]; steps: { position: number; text: string }[]; source: string | null;
}
export interface BackendPlanResult { outcome: Outcome; plannedMeal: BackendPlannedMeal | null }

export class BackendError extends Error {}

export class BackendClient {
  private readonly config: Config;
  private readonly fetchImpl: typeof fetch;

  constructor(config: Config, fetchImpl: typeof fetch = fetch) {
    this.config = config;
    this.fetchImpl = fetchImpl;
  }

  private async send(path: string, init: RequestInit, requestId: string): Promise<Response> {
    try {
      return await this.fetchImpl(`${this.config.backendUrl}${path}`, {
        ...init,
        headers: { ...init.headers, "x-request-id": requestId },
        signal: AbortSignal.timeout(this.config.backendTimeoutMs),
      });
    } catch (cause) {
      throw new BackendError("The backend could not be reached in time.", { cause });
    }
  }

  async week(week: string, requestId: string): Promise<BackendWeek> {
    const response = await this.send(`/weeks/${encodeURIComponent(week)}`, {}, requestId);
    if (!response.ok) throw new BackendError(`The backend refused the week request (${response.status}).`);
    return (await response.json()) as BackendWeek;
  }

  async recipes(requestId: string): Promise<BackendRecipeSummary[]> {
    const response = await this.send("/recipes", {}, requestId);
    if (!response.ok) throw new BackendError(`The backend refused the recipe list (${response.status}).`);
    return (await response.json()) as BackendRecipeSummary[];
  }

  /** Null when the recipe is not in the catalogue. */
  async recipe(id: string, requestId: string): Promise<BackendRecipe | null> {
    const response = await this.send(`/recipes/${encodeURIComponent(id)}`, {}, requestId);
    if (response.status === 404) return null;
    if (!response.ok) throw new BackendError(`The backend refused the recipe request (${response.status}).`);
    return (await response.json()) as BackendRecipe;
  }

  /**
   * Passes the request through. Anything that is not a clear backend outcome (unreachable, slow,
   * 400, unreadable body) becomes saveFailed, so the app never reports a save the backend did not commit (AD-7).
   */
  async planMeal(input: { week: string; date: string; recipeId: string }, requestId: string): Promise<BackendPlanResult> {
    try {
      const response = await this.send("/planned-meals", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }, requestId);
      const body = (await response.json()) as Partial<BackendPlanResult>;
      if (!isOutcome(body.outcome)) return { outcome: "saveFailed", plannedMeal: null };
      const plannedMeal = body.plannedMeal ?? null;
      // saved / alreadyPlanned must carry the meal; a reply without one is not a trustworthy save.
      if ((body.outcome === "saved" || body.outcome === "alreadyPlanned") && plannedMeal === null) {
        return { outcome: "saveFailed", plannedMeal: null };
      }
      return { outcome: body.outcome, plannedMeal };
    } catch {
      return { outcome: "saveFailed", plannedMeal: null };
    }
  }
}

const OUTCOMES: readonly string[] = ["saved", "alreadyPlanned", "dateOutsideWeek", "recipeNotInCatalogue", "saveFailed"];
function isOutcome(value: unknown): value is Outcome {
  return typeof value === "string" && OUTCOMES.includes(value);
}
