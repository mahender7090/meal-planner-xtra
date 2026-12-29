import { randomUUID } from "node:crypto";
import Fastify, { type FastifyInstance, type FastifyRequest } from "fastify";
import {
  callService,
  datesOfWeek,
  getJson,
  InvalidWeekError,
  ServiceUnavailableError,
  type CallOptions,
  type CatalogueEntry,
  type CatalogueRecipe,
  type PlannedMeal,
  type RecipeSummary,
  type ServiceAnswer,
  type WeekView,
} from "@meal-planner/shared";
import { toRecipeDetails } from "./recipe-details.ts";
import { toWeekView } from "./week-view.ts";

/** The addresses of the services behind the BFF. A real service replaces a mock by a change of address. */
export interface BffSettings {
  identityUrl: string;
  recipesUrl: string;
  planningUrl: string;
  /** The longest time to wait for one service, in milliseconds. */
  timeoutMs: number;
}

/**
 * Reads the names of all recipes in the catalogue. The week view stays useful
 * without the names, so a catalogue that is down gives no names and no error.
 *
 * @param settings The addresses of the services.
 * @param options The settings for the call.
 * @param request The request of the user app, used to log the problem.
 * @returns The recipe names, found by the @id of the recipe.
 */
async function readRecipeNames(
  settings: BffSettings,
  options: CallOptions,
  request: FastifyRequest,
): Promise<Map<string, string>> {
  try {
    const recipes = await getJson<CatalogueEntry[]>(`${settings.recipesUrl}/recipes`, options);
    return new Map(recipes.map((recipe) => [recipe["@id"], recipe.name]));
  } catch (error) {
    if (!(error instanceof ServiceUnavailableError)) {
      throw error;
    }
    request.log.warn(error);
    return new Map();
  }
}

/**
 * Asks the identity service who the planner is. The planner never comes from
 * the client, so a client cannot change the plan of another person.
 *
 * @param settings The addresses of the services.
 * @param options The settings for the call.
 * @returns The address of the plans of this planner in the planning service.
 * @throws ServiceUnavailableError when the identity service gives no usable answer.
 */
async function plannerAddress(settings: BffSettings, options: CallOptions): Promise<string> {
  const planner = await getJson<{ id: string }>(`${settings.identityUrl}/identity/me`, options);
  return `${settings.planningUrl}/planners/${encodeURIComponent(planner.id)}`;
}

/**
 * Builds the BFF, the only server that the user app calls.
 *
 * @param settings The addresses of the services behind the BFF.
 * @param logger True to write a log line for each request.
 * @returns The server, which does not listen yet.
 */
export function buildBff(settings: BffSettings, logger = false): FastifyInstance {
  const app = Fastify({ logger, genReqId: () => randomUUID() });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof InvalidWeekError) {
      return reply.code(400).send({ message: error.message });
    }
    if (error instanceof ServiceUnavailableError) {
      request.log.error(error);
      // The recipe calls use only the catalogue. The week view still works when the catalogue is down.
      const missing = request.url.startsWith("/api/recipes") ? "The recipes are" : "The meal planner is";
      return reply.code(503).send({ message: `${missing} not available now. Try again later.` });
    }
    return reply.send(error);
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.get<{ Params: { week: string } }>("/api/weeks/:week", async (request): Promise<WeekView> => {
    const { week } = request.params;
    // An invalid week must give a clear message, also when a service is down.
    datesOfWeek(week);
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const planner = await plannerAddress(settings, options);
    const meals = await getJson<PlannedMeal[]>(`${planner}/weeks/${week}/meals`, options);
    const recipeNames = meals.length > 0 ? await readRecipeNames(settings, options, request) : new Map<string, string>();
    return toWeekView(week, meals, recipeNames);
  });

  app.get("/api/recipes", async (request): Promise<RecipeSummary[]> => {
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const recipes = await getJson<CatalogueEntry[]>(`${settings.recipesUrl}/recipes`, options);
    return recipes.map((recipe) => ({ id: recipe["@id"], name: recipe.name, category: recipe.recipeCategory }));
  });

  app.get<{ Params: { recipeId: string } }>("/api/recipes/:recipeId", async (request, reply) => {
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const url = `${settings.recipesUrl}/recipes/${encodeURIComponent(request.params.recipeId)}`;
    const answer = await callService("GET", url, options);
    if (answer.status === 404) {
      return reply.code(404).send({ message: "This recipe is not in the catalogue." });
    }
    if (answer.status !== 200) {
      throw new ServiceUnavailableError(url, new Error(`Status ${answer.status}`));
    }
    return toRecipeDetails(answer.body as CatalogueRecipe);
  });

  app.put<{ Params: { week: string; mealId: string } }>("/api/weeks/:week/meals/:mealId", async (request, reply) => {
    const { week, mealId } = request.params;
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const planner = await plannerAddress(settings, options);
    // Only these three fields go to the planning service, so the client cannot set a planner or a state.
    const { date, slot, recipeId } = (request.body ?? {}) as { date?: unknown; slot?: unknown; recipeId?: unknown };
    let answer: ServiceAnswer;
    try {
      const url = `${planner}/weeks/${encodeURIComponent(week)}/meals/${encodeURIComponent(mealId)}`;
      answer = await callService("PUT", url, options, { date, slot, recipeId });
    } catch (error) {
      request.log.error(error);
      return reply.code(503).send({
        message: "The meal planner did not answer, so it is not certain that the meal is saved. Try again.",
      });
    }
    // The planning service writes its messages for the user, so the BFF passes them on.
    return reply.code(answer.status).send(answer.body);
  });

  return app;
}
