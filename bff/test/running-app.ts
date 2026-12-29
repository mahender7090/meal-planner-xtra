import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { FastifyInstance } from "fastify";
import { buildMocks } from "../../backend/mocks/src/app.ts";
import { EXERCISE_RECIPES_FOLDER, readRecipes } from "../../backend/mocks/src/recipes.ts";
import { buildPlanning } from "../../backend/planning/src/app.ts";
import { PlanStore } from "../../backend/planning/src/store.ts";
import { buildBff } from "../src/app.ts";

/** The BFF with the real services behind it. A test can close one service to see what happens. */
export interface RunningApp {
  bff: FastifyInstance;
  identity: FastifyInstance;
  catalogue: FastifyInstance;
  planning: FastifyInstance;
  store: PlanStore;
  databaseFile: string;
  /** Stops all services and deletes the database file. */
  stop: () => Promise<void>;
}

/**
 * Starts all services on free ports, with a new and empty database file.
 *
 * @returns The running services.
 */
export async function startApp(): Promise<RunningApp> {
  const folder = mkdtempSync(join(tmpdir(), "bff-"));
  const databaseFile = join(folder, "planning.sqlite");
  const store = new PlanStore(databaseFile);
  const freePort = { host: "127.0.0.1", port: 0 };
  const identity = buildMocks([]);
  const identityUrl = await identity.listen(freePort);
  const catalogue = buildMocks(readRecipes(EXERCISE_RECIPES_FOLDER));
  const recipesUrl = await catalogue.listen(freePort);
  const planning = buildPlanning(store, { recipesUrl, timeoutMs: 300 });
  const planningUrl = await planning.listen(freePort);
  const bff = buildBff({ identityUrl, recipesUrl, planningUrl, timeoutMs: 500 });
  const stop = async (): Promise<void> => {
    await Promise.all([bff, identity, catalogue, planning].map((app) => app.close()));
    store.close();
    rmSync(folder, { recursive: true });
  };
  return { bff, identity, catalogue, planning, store, databaseFile, stop };
}
