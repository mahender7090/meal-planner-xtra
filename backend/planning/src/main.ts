import { fileURLToPath } from "node:url";
import { buildPlanning } from "./app.ts";
import { PlanStore } from "./store.ts";

const databaseFile =
  process.env.PLANNING_DATABASE ?? fileURLToPath(new URL("../data/planning.sqlite", import.meta.url));

const store = new PlanStore(databaseFile);
const app = buildPlanning(store, true);
await app.listen({ host: "127.0.0.1", port: Number(process.env.PLANNING_PORT ?? 3001) });
