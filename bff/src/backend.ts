import type { Config } from './config';

/** Shapes of contract.yaml (epic design). Names are mapped one to one; no rule lives here (AD-2). */
export interface BackendPlannedMeal { id: string; date: string; recipeId: string; recipeFound: boolean; recipeName: string | null }
export interface BackendWeek { week: string; startDate: string; endDate: string; days: { date: string; meals: BackendPlannedMeal[] }[] }
export interface BackendRecipeSummary { id: string; name: string; category?: string | null }
export interface BackendRecipe { id: string; name: string; category: string; yield: string; ingredients: string[]; steps: { position: number; text: string }[]; source?: string | null }
export type BackendOutcome = 'saved' | 'alreadyPlanned' | 'dateOutsideWeek' | 'recipeNotInCatalogue' | 'saveFailed';
export interface BackendPlanResult { outcome: BackendOutcome; plannedMeal?: BackendPlannedMeal | null }

export type BackendChangeOutcome = 'moved' | 'removed' | 'alreadyPlanned' | 'notFound' | 'saveFailed';
export interface BackendChangeResult { outcome: BackendChangeOutcome; plannedMeal?: BackendPlannedMeal | null }

export class BackendError extends Error {}
/** The backend said 400: the BFF sent something it should not have. A bug, not a failed save, so it is not hidden as SAVE_FAILED. */
export class MalformedRequestError extends BackendError {}

export class BackendClient {
  constructor(private readonly cfg: Config, private readonly fetchImpl: typeof fetch = fetch) {}

  private async call(path: string, init?: RequestInit): Promise<Response> {
    try {
      return await this.fetchImpl(`${this.cfg.backendUrl}${path}`, { ...init, signal: AbortSignal.timeout(this.cfg.backendTimeoutMs) });
    } catch (e) {
      throw new BackendError(`Backend unreachable or too slow: ${(e as Error).message}`);
    }
  }

  private async json<T>(r: Response, what: string): Promise<T> {
    try {
      return (await r.json()) as T;
    } catch {
      throw new BackendError(`Backend answered something that is not JSON for ${what}`);
    }
  }

  async week(week: string): Promise<BackendWeek> {
    const r = await this.call(`/weeks/${encodeURIComponent(week)}`);
    if (!r.ok) throw new BackendError(`Backend answered ${r.status} for the week ${week}`);
    return this.json<BackendWeek>(r, 'the week');
  }

  async recipes(): Promise<BackendRecipeSummary[]> {
    const r = await this.call('/recipes');
    if (!r.ok) throw new BackendError(`Backend answered ${r.status} for the recipe list`);
    return this.json<BackendRecipeSummary[]>(r, 'the recipe list');
  }

  /** Null when the backend has no such recipe (E01-REQ-15). */
  async recipe(id: string): Promise<BackendRecipe | null> {
    const r = await this.call(`/recipes/${encodeURIComponent(id)}`);
    if (r.status === 404) return null;
    if (!r.ok) throw new BackendError(`Backend answered ${r.status} for the recipe`);
    return this.json<BackendRecipe>(r, 'the recipe');
  }

  /** Any silence or unexpected answer becomes saveFailed (AD-16): the customer is told, and the app refetches the week. Only a 400 is raised. */
  private async write<T extends { outcome: string }>(path: string, init: RequestInit): Promise<T> {
    try {
      const r = await this.call(path, init);
      if (r.status === 400) throw new MalformedRequestError('The backend rejected the request as malformed');
      const body = (await r.json()) as T;
      if (!body || typeof body.outcome !== 'string') return { outcome: 'saveFailed' } as T;
      return body;
    } catch (e) {
      if (e instanceof MalformedRequestError) throw e;
      return { outcome: 'saveFailed' } as T;
    }
  }

  planMeal(input: { week: string; date: string; recipeId: string }): Promise<BackendPlanResult> {
    return this.write('/planned-meals', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) });
  }

  /** Same day-to-day rule as planMeal: silence or garbage means saveFailed and the plan is as it was. */
  moveMeal(input: { id: string; date: string }): Promise<BackendChangeResult> {
    return this.write<BackendChangeResult>(`/planned-meals/${encodeURIComponent(input.id)}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ date: input.date }),
    });
  }

  removeMeal(id: string): Promise<BackendChangeResult> {
    return this.write<BackendChangeResult>(`/planned-meals/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
}
