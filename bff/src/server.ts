import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import mercurius from "mercurius";
import type { Backend, BackendMeal } from "./backend-client.js";
import { userMessage, type Context } from "./messages.js";

const here = dirname(fileURLToPath(import.meta.url));
const schema = readFileSync(resolve(here, "../schema.graphql"), "utf8"); // schema-first (AD-8)

const SLOT_ORDER = ["breakfast", "lunch", "dinner", "snack"];
const SLOT_TO_GQL = (s: string) => s.toUpperCase();
const SLOT_FROM_GQL = (s?: string | null) => (s ? s.toLowerCase() : null);

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export async function buildServer(backend: Backend): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  await app.register(cors, { origin: true });

  // Joins the recipe at read time (AD-3); never stores or caches it (INV-1).
  const meal = (m: BackendMeal) => ({
    id: m.id,
    date: m.date,
    slot: SLOT_TO_GQL(m.slot),
    recipe: backend.recipe(m.recipeId),
  });

  const toWeek = (w: Awaited<ReturnType<Backend["weekById"]>>) => ({
    id: w.id,
    startDate: w.startDate,
    endDate: w.endDate,
    previousWeekId: w.previousWeekId,
    nextWeekId: w.nextWeekId,
    days: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(w.startDate, i);
      const meals = w.meals
        .filter((m) => m.date === date)
        .sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)); // stable: keeps created order
      return { date, meals: meals.map(meal) };
    }),
  });

  const errors = (res: { status: string; errors?: { code: string; params?: Record<string, unknown> }[] }, ctx: Context) =>
    (res.errors ?? [{ code: "SAVE_FAILED" }]).map((e) => ({ code: e.code, message: userMessage(e, ctx) }));

  app.register(mercurius, {
    schema,
    resolvers: {
      Query: {
        weekContaining: async (_: unknown, { date }: { date: string }) => toWeek(await backend.weekByDate(date)),
        week: async (_: unknown, { id }: { id: string }) => toWeek(await backend.weekById(id)),
        recipes: () => backend.recipes(),
        recipe: (_: unknown, { id }: { id: string }) => backend.recipe(id),
      },
      Mutation: {
        movePlannedMeal: async (_: unknown, { input }: { input: any }) => {
          const res = await backend.moveMeal(input.weekId, input.mealId, {
            date: input.date, slot: SLOT_FROM_GQL(input.slot)!, confirmed: input.confirmed,
          });
          if (res.status === "saved") return { meal: meal(res.meal), needsConfirmation: false, userErrors: [] };
          if (res.status === "needs-confirmation") return { meal: null, needsConfirmation: true, userErrors: [] };
          return { meal: null, needsConfirmation: false, userErrors: errors(res, "change") };
        },
        removePlannedMeal: async (_: unknown, { input }: { input: any }) => {
          const res = await backend.removeMeal(input.weekId, input.mealId);
          if (res.status === "removed") return { removedMealId: res.mealId, userErrors: [] };
          return { removedMealId: null, userErrors: errors(res, "change") };
        },
        restorePlannedMeal: async (_: unknown, { input }: { input: any }) => {
          const res = await backend.restoreMeal(input.weekId, input.mealId, {
            recipeId: input.recipeId, date: input.date, slot: SLOT_FROM_GQL(input.slot)!,
          });
          if (res.status === "saved") return { meal: meal(res.meal), userErrors: [] };
          return { meal: null, userErrors: errors(res, "undo") };
        },
        addPlannedMeal: async (_: unknown, { input }: { input: any }) => {
          const res = await backend.addMeal(input.weekId, {
            recipeId: input.recipeId,
            date: input.date,
            slot: SLOT_FROM_GQL(input.slot),
            confirmed: input.confirmed,
          });
          if (res.status === "saved") return { meal: meal(res.meal), needsConfirmation: false, userErrors: [] };
          if (res.status === "needs-confirmation") return { meal: null, needsConfirmation: true, userErrors: [] };
          return {
            meal: null,
            needsConfirmation: false,
            userErrors: res.errors.map((e) => ({ code: e.code, message: userMessage(e) })),
          };
        },
      },
    },
  });
  return app;
}
