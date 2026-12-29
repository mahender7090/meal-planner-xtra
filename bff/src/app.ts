import { randomUUID } from "node:crypto";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from "fastify";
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
  /** The folder with the built user app. Without it, the BFF answers only the calls under /api. */
  userAppFolder?: string;
}

/**
 * Reads all recipes in the catalogue, for their names and categories. The week
 * view stays useful without them, so a catalogue that is down gives no recipes and no error.
 *
 * @param settings The addresses of the services.
 * @param options The settings for the call.
 * @param request The request of the user app, used to log the problem.
 * @returns The recipes, found by their @id.
 */
async function readRecipesById(
  settings: BffSettings,
  options: CallOptions,
  request: FastifyRequest,
): Promise<Map<string, CatalogueEntry>> {
  try {
    const recipes = await getJson<CatalogueEntry[]>(`${settings.recipesUrl}/recipes`, options);
    return new Map(recipes.map((recipe) => [recipe["@id"], recipe]));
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

/** The address of one planned meal in the open week. */
interface MealRoute {
  Params: { week: string; mealId: string };
}

/**
 * Asks the planning service to add, move, choose or remove one planned meal.
 *
 * @param settings The addresses of the services.
 * @param request The request of the user app.
 * @param reply The answer to the user app.
 * @param method PUT to add a meal, PATCH to move it, POST to choose it, or DELETE to remove it.
 * @param content The checked fields of the request, or undefined when the request needs no content.
 * @returns The answer of the planning service, or status 503 when that service gives no answer.
 * @throws ServiceUnavailableError when the identity service gives no usable answer.
 */
async function changePlan(
  settings: BffSettings,
  request: FastifyRequest<MealRoute>,
  reply: FastifyReply,
  method: "PUT" | "PATCH" | "POST" | "DELETE",
  content?: Record<string, unknown>,
): Promise<FastifyReply> {
  const { week, mealId } = request.params;
  const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
  const planner = await plannerAddress(settings, options);
  let answer: ServiceAnswer;
  try {
    const meal = `${planner}/weeks/${encodeURIComponent(week)}/meals/${encodeURIComponent(mealId)}`;
    answer = await callService(method, method === "POST" ? `${meal}/choose` : meal, options, content);
  } catch (error) {
    request.log.error(error);
    const subject = method === "PUT" ? "meal" : "change";
    return reply.code(503).send({
      message: `The meal planner did not answer, so it is not certain that the ${subject} is saved. Try again.`,
    });
  }
  // The planning service writes its messages for the user, so the BFF passes them on.
  return reply.code(answer.status).send(answer.body);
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

  if (settings.userAppFolder) {
    app.register(fastifyStatic, { root: settings.userAppFolder });
  }

  app.get("/health", async () => ({ status: "ok" }));

  app.get<{ Params: { week: string } }>("/api/weeks/:week", async (request): Promise<WeekView> => {
    const { week } = request.params;
    // An invalid week must give a clear message, also when a service is down.
    datesOfWeek(week);
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const planner = await plannerAddress(settings, options);
    const meals = await getJson<PlannedMeal[]>(`${planner}/weeks/${week}/meals`, options);
    const recipes = meals.length > 0 ? await readRecipesById(settings, options, request) : new Map();
    return toWeekView(week, meals, recipes);
  });

  app.get("/api/recipes", async (request): Promise<RecipeSummary[]> => {
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const recipes = await getJson<CatalogueEntry[]>(`${settings.recipesUrl}/recipes`, options);
    return recipes.map((recipe) => ({
      id: recipe["@id"],
      name: recipe.name,
      category: recipe.recipeCategory,
      yield: recipe.recipeYield,
    }));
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

  app.put<MealRoute>("/api/weeks/:week/meals/:mealId", async (request, reply) => {
    // Only these four fields go to the planning service, so the client cannot set a planner.
    const { date, slot, recipeId, state } = (request.body ?? {}) as Record<string, unknown>;
    return changePlan(settings, request, reply, "PUT", { date, slot, recipeId, state });
  });

  app.patch<MealRoute>("/api/weeks/:week/meals/:mealId", async (request, reply) => {
    const { date, slot } = (request.body ?? {}) as { date?: unknown; slot?: unknown };
    return changePlan(settings, request, reply, "PATCH", { date, slot });
  });

  app.post<MealRoute>("/api/weeks/:week/meals/:mealId/choose", async (request, reply) =>
    changePlan(settings, request, reply, "POST"),
  );

  app.delete<MealRoute>("/api/weeks/:week/meals/:mealId", async (request, reply) =>
    changePlan(settings, request, reply, "DELETE"),
  );

  return app;
}
