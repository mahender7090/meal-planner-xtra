import { fileURLToPath } from "node:url";
import { buildPlanning } from "./app.ts";
import { PlanStore } from "./store.ts";

const databaseFile =
  process.env.PLANNING_DATABASE ?? fileURLToPath(new URL("../data/planning.sqlite", import.meta.url));

const app = buildPlanning(
  new PlanStore(databaseFile),
  {
    recipesUrl: process.env.RECIPES_URL ?? `http://127.0.0.1:${process.env.MOCKS_PORT ?? 3002}`,
    // This is shorter than the time that the BFF waits, so that the BFF still receives the answer of this service.
    timeoutMs: 1000,
  },
  true,
);
await app.listen({ host: "127.0.0.1", port: Number(process.env.PLANNING_PORT ?? 3001) });
