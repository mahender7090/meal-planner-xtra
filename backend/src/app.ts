import Fastify, { type FastifyInstance } from "fastify";
import type { Catalogue } from "./catalogue.js";
import { validateMeal, type MealInput, type Validation } from "./rules.js";
import type { PlanStore, Slot } from "./store.js";
import { weekById, weekContaining, type Week } from "./weeks.js";

export function buildApp(deps: { catalogue: Catalogue; store: PlanStore }): FastifyInstance {
  const { catalogue, store } = deps;
  const app = Fastify({ logger: false });

  const weekBody = (w: Week) => ({ ...w, meals: store.mealsInWeek(w.id) });

  app.get<{ Params: { date: string } }>("/weeks/by-date/:date", async (req, reply) => {
    const w = weekContaining(req.params.date);
    if (!w) return reply.code(400).send({ errors: [{ code: "INVALID_DATE" }] });
    return weekBody(w);
  });

  app.get<{ Params: { weekId: string } }>("/weeks/:weekId", async (req, reply) => {
    const w = weekById(req.params.weekId);
    if (!w) return reply.code(400).send({ errors: [{ code: "INVALID_WEEK" }] });
    return weekBody(w);
  });

  app.get("/recipes", async () =>
    [...catalogue.values()]
      .map((r) => ({ id: r.id, name: r.name }))
      .sort((a, b) => a.name.localeCompare(b.name, "nl")),
  );

  app.get<{ Params: { id: string } }>("/recipes/:id", async (req, reply) => {
    const r = catalogue.get(req.params.id);
    return r ?? reply.code(404).send({ errors: [{ code: "RECIPE_NOT_FOUND" }] });
  });

  app.post<{ Params: { weekId: string }; Body: MealInput }>("/weeks/:weekId/meals", async (req, reply) => {
    const week = weekById(req.params.weekId);
    if (!week) return reply.code(400).send({ status: "rejected", errors: [{ code: "INVALID_WEEK" }] });
    const input = (req.body ?? {}) as MealInput;

    try {
      const result = store.insertMeal(
        week.id,
        { date: input.date, slot: input.slot as Slot, recipeId: input.recipeId },
        (existing) => {
          const v = validateMeal(week, input, existing, catalogue);
          return v.ok ? null : v;
        },
      );
      if ("saved" in result) return reply.code(201).send({ status: "saved", meal: result.saved });
      const v = result.rejected;
      if ("needsConfirmation" in v) {
        return reply.code(200).send({ status: "needs-confirmation", reason: v.needsConfirmation });
      }
      return reply.code(422).send({ status: "rejected", errors: v.errors });
    } catch {
      // The transaction rolled back, so the last saved plan is intact (INV-5).
      return reply.code(500).send({ status: "failed", errors: [{ code: "SAVE_FAILED" }] });
    }
  });

  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const rejection = (reply: any, v: Validation) =>
    "needsConfirmation" in v
      ? reply.code(200).send({ status: "needs-confirmation", reason: v.needsConfirmation })
      : reply.code(422).send({ status: "rejected", errors: (v as { errors: unknown }).errors });
  const failed = (reply: any) => reply.code(500).send({ status: "failed", errors: [{ code: "SAVE_FAILED" }] });
  const notFound = (reply: any) => reply.code(404).send({ status: "rejected", errors: [{ code: "MEAL_NOT_FOUND" }] });

  // Move: reuses validateMeal with the moved meal left out of the existing list (AD-18).
  app.patch<{ Params: { weekId: string; mealId: string }; Body: Omit<MealInput, "recipeId"> }>(
    "/weeks/:weekId/meals/:mealId",
    async (req, reply) => {
      const week = weekById(req.params.weekId);
      if (!week) return reply.code(400).send({ status: "rejected", errors: [{ code: "INVALID_WEEK" }] });
      const body = (req.body ?? {}) as Omit<MealInput, "recipeId">;
      try {
        const result = store.moveMeal(week.id, req.params.mealId, { date: body.date, slot: body.slot as Slot }, (meal, others) => {
          const v = validateMeal(week, { ...body, recipeId: meal.recipeId }, others, catalogue);
          return v.ok ? null : v;
        });
        if ("notFound" in result) return notFound(reply);
        if ("moved" in result) return { status: "saved", meal: result.moved };
        return rejection(reply, result.rejected);
      } catch {
        return failed(reply);
      }
    },
  );

  app.delete<{ Params: { weekId: string; mealId: string } }>("/weeks/:weekId/meals/:mealId", async (req, reply) => {
    const week = weekById(req.params.weekId);
    if (!week) return reply.code(400).send({ status: "rejected", errors: [{ code: "INVALID_WEEK" }] });
    try {
      return store.removeMeal(week.id, req.params.mealId)
        ? { status: "removed", mealId: req.params.mealId }
        : notFound(reply);
    } catch {
      return failed(reply);
    }
  });

  app.put<{ Params: { weekId: string; mealId: string }; Body: MealInput }>("/weeks/:weekId/meals/:mealId", async (req, reply) => {
    const week = weekById(req.params.weekId);
    if (!week) return reply.code(400).send({ status: "rejected", errors: [{ code: "INVALID_WEEK" }] });
    const body = (req.body ?? {}) as MealInput;
    if (!UUID.test(req.params.mealId)) return reply.code(422).send({ status: "rejected", errors: [{ code: "INVALID_MEAL_ID" }] });
    try {
      const result = store.restoreMeal(
        week.id,
        { id: req.params.mealId, date: body.date, slot: body.slot as Slot, recipeId: body.recipeId },
        (existing) => {
          const v = validateMeal(week, { ...body, confirmed: true }, existing, catalogue); // no repeat prompt on Undo
          return v.ok ? null : v;
        },
      );
      if ("exists" in result) return reply.code(409).send({ status: "rejected", errors: [{ code: "MEAL_ALREADY_EXISTS" }] });
      if ("saved" in result) return reply.code(201).send({ status: "saved", meal: result.saved });
      return rejection(reply, result.rejected);
    } catch {
      return failed(reply);
    }
  });

  return app;
}
