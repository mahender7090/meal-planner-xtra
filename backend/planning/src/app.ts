import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from "fastify";
import {
  datesOfWeek,
  getJson,
  InvalidWeekError,
  ServiceUnavailableError,
  type CatalogueEntry,
  type PlannedMeal,
} from "@meal-planner/shared";
import { InvalidMealError, readMealMove, readNewMeal } from "./meal-input.ts";
import { DuplicateMealError, MealIdConflictError, type PlanStore } from "./store.ts";

/** The address of the recipe catalogue and the longest time to wait for it. */
export interface PlanningSettings {
  recipesUrl: string;
  timeoutMs: number;
}

/** The address of one planned meal. */
interface MealRoute {
  Params: { plannerId: string; week: string; mealId: string };
}

/**
 * Explains to the user that a meal is not in the open week.
 *
 * @param week The ISO year-week that is open in the user app.
 * @returns The explanation.
 */
function mealNotInPlan(week: string): { message: string } {
  return { message: `This meal is not in the plan of week ${week}.` };
}

/**
 * Tells the user that the database could not store a change.
 *
 * @param error The problem. A problem that the user can solve goes on to the error handler of the server.
 * @param request The request of the BFF, used to log the problem.
 * @param reply The answer to the BFF.
 * @param subject The thing that is not saved, for example "meal".
 * @returns The answer with status 500.
 */
function answerFailedSave(error: unknown, request: FastifyRequest, reply: FastifyReply, subject: string): FastifyReply {
  if (error instanceof MealIdConflictError || error instanceof DuplicateMealError) {
    throw error;
  }
  request.log.error(error);
  return reply.code(500).send({ message: `The ${subject} is not saved because of a technical problem. Try again.` });
}

/**
 * Builds the server of the planning service. Only the BFF calls it.
 *
 * @param store The storage of the plans.
 * @param settings The settings for the calls to the recipe catalogue.
 * @param logger True to write a log line for each request.
 * @returns The server, which does not listen yet.
 */
export function buildPlanning(store: PlanStore, settings: PlanningSettings, logger = false): FastifyInstance {
  const app = Fastify({ logger, requestIdHeader: "x-correlation-id" });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof InvalidWeekError || error instanceof InvalidMealError) {
      return reply.code(400).send({ message: error.message });
    }
    if (error instanceof MealIdConflictError || error instanceof DuplicateMealError) {
      return reply.code(409).send({ message: error.message });
    }
    if (error instanceof ServiceUnavailableError) {
      request.log.error(error);
      return reply
        .code(503)
        .send({ message: "The recipe catalogue is not available now, so the meal is not saved. Try again later." });
    }
    if (error instanceof Error && "statusCode" in error && Number(error.statusCode) < 500) {
      return reply.send(error);
    }
    request.log.error(error);
    return reply
      .code(500)
      .send({ message: "There is a technical problem, so it is not certain that the meal is saved. Try again." });
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.get<{ Params: { plannerId: string; week: string } }>(
    "/planners/:plannerId/weeks/:week/meals",
    async (request): Promise<PlannedMeal[]> => {
      const { plannerId, week } = request.params;
      datesOfWeek(week);
      return store.mealsOfWeek(plannerId, week);
    },
  );

  app.put<MealRoute>(
    "/planners/:plannerId/weeks/:week/meals/:mealId",
    async (request, reply) => {
      const { plannerId, week, mealId } = request.params;
      const meal = readNewMeal(plannerId, week, mealId, request.body);
      // A repeated save must succeed also when the catalogue is down, because the meal is already in the plan.
      const alreadySaved = store.findSavedMeal(meal);
      if (alreadySaved) {
        return alreadySaved;
      }
      let recipes: CatalogueEntry[];
      try {
        recipes = await getJson<CatalogueEntry[]>(`${settings.recipesUrl}/recipes`, {
          correlationId: request.id,
          timeoutMs: settings.timeoutMs,
        });
      } catch (error) {
        // When the user presses Save twice, the other request can save the meal while this one waits.
        const savedMeanwhile = store.findSavedMeal(meal);
        if (savedMeanwhile) {
          return savedMeanwhile;
        }
        throw error;
      }
      if (!recipes.some((recipe) => recipe["@id"] === meal.recipeId)) {
        throw new InvalidMealError("That recipe is not in the catalogue.");
      }
      try {
        return store.saveMeal(meal);
      } catch (error) {
        return answerFailedSave(error, request, reply, "meal");
      }
    },
  );

  app.patch<MealRoute>("/planners/:plannerId/weeks/:week/meals/:mealId", async (request, reply) => {
    const { plannerId, week, mealId } = request.params;
    const move = readMealMove(week, request.body);
    try {
      const moved = store.moveMeal(plannerId, week, mealId, move);
      return moved ?? reply.code(404).send(mealNotInPlan(week));
    } catch (error) {
      return answerFailedSave(error, request, reply, "change");
    }
  });

  app.post<MealRoute>("/planners/:plannerId/weeks/:week/meals/:mealId/choose", async (request, reply) => {
    const { plannerId, week, mealId } = request.params;
    datesOfWeek(week);
    try {
      return store.chooseMeal(plannerId, week, mealId) ?? reply.code(404).send(mealNotInPlan(week));
    } catch (error) {
      return answerFailedSave(error, request, reply, "change");
    }
  });

  app.delete<MealRoute>("/planners/:plannerId/weeks/:week/meals/:mealId", async (request, reply) => {
    const { plannerId, week, mealId } = request.params;
    datesOfWeek(week);
    try {
      store.removeMeal(plannerId, week, mealId);
      return { id: mealId };
    } catch (error) {
      return answerFailedSave(error, request, reply, "change");
    }
  });

  return app;
}
