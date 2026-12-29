// Screen-shaped GraphQL: composes backend calls into one response per view. No business rule here.
import { readFileSync } from "node:fs";
import { buildSchema, GraphQLError } from "graphql";
import { BackendError, type BackendClient, type BackendWeek } from "../backend-client.ts";

export const schema = buildSchema(readFileSync(new URL("../schema.graphql", import.meta.url), "utf8"));

function wrap<A, R>(fn: (a: A) => Promise<R>) {
  return async (args: A): Promise<R> => {
    try { return await fn(args); }
    catch (e) {
      if (e instanceof BackendError) throw new GraphQLError(e.message, { extensions: { code: e.code } });
      throw e;
    }
  };
}

export function createRoot(backend: BackendClient) {
  const shapeWeek = async (w: BackendWeek) => {
    // Recipe names are joined per request from the backend; nothing is cached (AD-5).
    const needsNames = w.plannedMeals.length > 0;
    const names = new Map((needsNames ? await backend.recipes() : []).map((r) => [r.id, r]));
    const [isoYear, weekNo] = w.week.split("-W");
    return {
      id: w.week,
      isoYear: Number(isoYear),
      weekNumber: Number(weekNo),
      previousWeek: w.previousWeek,
      nextWeek: w.nextWeek,
      days: w.dates.map((date) => ({
        date,
        meals: w.plannedMeals
          .filter((m) => m.date === date)
          .map((m) => ({ ...m, recipe: names.get(m.recipeId) ?? null })),
      })),
    };
  };

  return {
    week: wrap(async ({ id }: { id: string }) => shapeWeek(await backend.week(id))),
    weekContaining: wrap(async ({ date }: { date: string }) => shapeWeek(await backend.weekContaining(date))),
    recipes: wrap(async () => backend.recipes()),
    recipe: wrap(async ({ id }: { id: string }) => backend.recipe(id)),
    addPlannedMeal: wrap(async ({ input }: { input: Parameters<BackendClient["addPlannedMeal"]>[0] }) => {
      const meal = await backend.addPlannedMeal(input);
      const recipe = (await backend.recipes()).find((r) => r.id === meal.recipeId) ?? null;
      return { ...meal, recipe };
    }),
  };
}
