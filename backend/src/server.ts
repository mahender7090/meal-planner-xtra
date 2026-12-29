import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createApp } from "./api/routes.ts";
import { loadCatalogue } from "./catalogue/catalogue.ts";
import { createPlanner } from "./domain/plan.ts";
import { openStore } from "./storage/storage.ts";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const port = Number(process.env.BACKEND_PORT ?? 3001);
const dbFile = process.env.DATABASE_FILE ?? here("../data/mealplanner.db");
const recipesDir = process.env.RECIPES_DIR ?? here("../../initiative-store/exercise/data/recipes");
const CUSTOMER_ID = process.env.CUSTOMER_ID ?? "customer-1"; // AD-8: one simulated customer

const catalogue = loadCatalogue(recipesDir);
const planner = createPlanner(openStore(dbFile, CUSTOMER_ID), catalogue, randomUUID);
createApp(planner, catalogue).listen(port, () => console.log(`backend on :${port} (${catalogue.list().length} recipes)`));
