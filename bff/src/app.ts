import { randomUUID } from "node:crypto";
import Fastify, { type FastifyInstance, type FastifyRequest } from "fastify";
import { datesOfWeek, InvalidWeekError, type PlannedMeal, type WeekView } from "@meal-planner/shared";
import { getJson, UpstreamUnavailableError, type CallOptions } from "./upstream.ts";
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
    const recipes = await getJson<{ "@id": string; name: string }[]>(`${settings.recipesUrl}/recipes`, options);
    return new Map(recipes.map((recipe) => [recipe["@id"], recipe.name]));
  } catch (error) {
    if (!(error instanceof UpstreamUnavailableError)) {
      throw error;
    }
    request.log.warn(error);
    return new Map();
  }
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
    if (error instanceof UpstreamUnavailableError) {
      request.log.error(error);
      return reply.code(503).send({ message: "The meal planner is not available now. Try again later." });
    }
    return reply.send(error);
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.get<{ Params: { week: string } }>("/api/weeks/:week", async (request): Promise<WeekView> => {
    const { week } = request.params;
    // An invalid week must give a clear message, also when a service is down.
    datesOfWeek(week);
    const options = { correlationId: request.id, timeoutMs: settings.timeoutMs };
    const planner = await getJson<{ id: string }>(`${settings.identityUrl}/identity/me`, options);
    const meals = await getJson<PlannedMeal[]>(
      `${settings.planningUrl}/planners/${encodeURIComponent(planner.id)}/weeks/${week}/meals`,
      options,
    );
    const recipeNames = meals.length > 0 ? await readRecipeNames(settings, options, request) : new Map<string, string>();
    return toWeekView(week, meals, recipeNames);
  });

  return app;
}
