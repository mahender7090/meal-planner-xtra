// AD-3/AD-10: HTTP only; every rule lives in domain/. Errors use the shared envelope.
import express from "express";
import { DomainError, type createPlanner } from "../domain/plan.ts";
import type { Catalogue } from "../catalogue/catalogue.ts";

type Planner = ReturnType<typeof createPlanner>;

export function createApp(planner: Planner, catalogue: Catalogue, log: (line: string) => void = console.log) {
  const app = express();
  app.use(express.json());
  const v1 = express.Router();

  // Week that contains a calendar date (AD-6: the screen only knows today's date).
  v1.get("/weeks", (req, res) => res.json(planner.getWeekContaining(String(req.query.date ?? ""))));

  v1.get("/weeks/:week", (req, res) => res.json(planner.getWeek(req.params.week)));

  v1.get("/recipes", (_req, res) =>
    res.json(catalogue.list().map(({ id, name, category, yield: y }) => ({ id, name, category, yield: y }))),
  );

  v1.get("/recipes/:id", (req, res) => {
    const recipe = catalogue.get(req.params.id);
    if (!recipe) throw new DomainError("RECIPE_NOT_FOUND", "This recipe isn't available any more.", 404);
    res.json(recipe);
  });

  v1.post("/planned-meals", (req, res) => {
    const { week, date, recipeId, idempotencyKey } = req.body ?? {};
    try {
      const { meal, created } = planner.schedule({ week, date, recipeId, idempotencyKey });
      log(`${new Date().toISOString()} schedule ${created ? "created" : "replayed"}`);
      res.status(created ? 201 : 200).json(meal);
    } catch (e) {
      log(`${new Date().toISOString()} schedule failed ${(e as DomainError).code ?? "INTERNAL"}`);
      throw e;
    }
  });

  app.use("/v1", v1);

  app.use((_req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "That address doesn't exist." } });
  });
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof DomainError) {
      res.status(err.status).json({ error: { code: err.code, message: err.message } });
    } else if ((err as { type?: string }).type === "entity.parse.failed") {
      res.status(400).json({ error: { code: "INVALID_REQUEST", message: "Something went wrong. Please try again." } });
    } else {
      res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." } });
    }
  });
  return app;
}
