import Fastify, { type FastifyInstance } from "fastify";
import type { CatalogueEntry } from "@meal-planner/shared";

/** The one simulated customer of the exercise. */
const PLANNER = { id: "planner-1", name: "Planner" };

/**
 * Builds the server that stands in for the existing Xtra services. The
 * identity service and the recipe catalogue each have their own path, so a
 * real service can later replace one of them by a change of address.
 *
 * @param recipes The recipes that the catalogue contains.
 * @param logger True to write a log line for each request.
 * @returns The server, which does not listen yet.
 */
export function buildMocks(recipes: CatalogueEntry[], logger = false): FastifyInstance {
  const app = Fastify({ logger, requestIdHeader: "x-correlation-id" });
  app.get("/health", async () => ({ status: "ok" }));
  app.get("/identity/me", async () => PLANNER);
  app.get("/recipes", async () => recipes);
  app.get<{ Params: { recipeId: string } }>("/recipes/:recipeId", async (request, reply) => {
    const recipe = recipes.find((candidate) => candidate["@id"] === request.params.recipeId);
    return recipe ?? reply.code(404).send({ message: "This recipe is not in the catalogue." });
  });
  return app;
}
