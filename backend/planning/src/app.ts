import Fastify, { type FastifyInstance } from "fastify";
import { datesOfWeek, InvalidWeekError } from "@meal-planner/shared";
import type { PlanStore } from "./store.ts";

/**
 * Builds the server of the planning service. Only the BFF calls it.
 *
 * @param store The storage of the plans.
 * @param logger True to write a log line for each request.
 * @returns The server, which does not listen yet.
 */
export function buildPlanning(store: PlanStore, logger = false): FastifyInstance {
  const app = Fastify({ logger, requestIdHeader: "x-correlation-id" });
  app.get("/health", async () => ({ status: "ok" }));
  app.get<{ Params: { plannerId: string; week: string } }>(
    "/planners/:plannerId/weeks/:week/meals",
    async (request, reply) => {
      const { plannerId, week } = request.params;
      try {
        datesOfWeek(week);
      } catch (error) {
        if (error instanceof InvalidWeekError) {
          return reply.code(400).send({ message: error.message });
        }
        throw error;
      }
      return store.mealsOfWeek(plannerId, week);
    },
  );
  return app;
}
