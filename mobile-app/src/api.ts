// BFF client: the screen's only network code. Failures surface as ApiError with the BFF's code and message.
import { API_URL } from './config';
import type { PlannedMeal, Recipe, RecipeSummary, Week } from './types';

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

type FetchLike = (url: string, init: any) => Promise<{ json(): Promise<any> }>;

const WEEK_FIELDS = `id isoYear weekNumber previousWeek nextWeek
  days { date meals { id date recipeId recipe { id name category yield } } }`;

export function createApi(fetchFn: FetchLike = fetch as any, url: string = API_URL) {
  async function run<T>(query: string, variables?: object): Promise<T> {
    let body: any;
    try {
      const res = await fetchFn(`${url}/graphql`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });
      body = await res.json();
    } catch {
      throw new ApiError('NETWORK', "Couldn't reach the planner. Try again.");
    }
    if (body?.errors?.length) {
      const e = body.errors[0];
      throw new ApiError(e.extensions?.code ?? 'UNKNOWN', e.message);
    }
    if (!body?.data) throw new ApiError('UNKNOWN', 'Something went wrong. Please try again.');
    return body.data as T;
  }

  return {
    weekContaining: async (date: string) =>
      (await run<{ weekContaining: Week }>(`query($date: String!){ weekContaining(date: $date) { ${WEEK_FIELDS} } }`, { date })).weekContaining,
    week: async (id: string) =>
      (await run<{ week: Week }>(`query($id: ID!){ week(id: $id) { ${WEEK_FIELDS} } }`, { id })).week,
    recipes: async () =>
      (await run<{ recipes: RecipeSummary[] }>(`{ recipes { id name category yield } }`)).recipes,
    recipe: async (id: string) =>
      (await run<{ recipe: Recipe | null }>(
        `query($id: ID!){ recipe(id: $id) { id name category yield ingredients steps } }`, { id })).recipe,
    addPlannedMeal: async (input: { week: string; date: string; recipeId: string; idempotencyKey: string }) =>
      (await run<{ addPlannedMeal: PlannedMeal }>(
        `mutation($input: AddPlannedMealInput!){ addPlannedMeal(input: $input) { id date recipeId recipe { id name category yield } } }`,
        { input })).addPlannedMeal,
  };
}
export type Api = ReturnType<typeof createApi>;
