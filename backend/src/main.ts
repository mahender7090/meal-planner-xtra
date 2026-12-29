import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "./app.js";
import { loadCatalogue } from "./catalogue.js";
import { PlanStore } from "./store.js";

const here = dirname(fileURLToPath(import.meta.url));
const catalogueDir = process.env.CATALOGUE_DIR ?? resolve(here, "../../initiative-store/exercise/data/recipes");
const dbPath = process.env.DB_PATH ?? resolve(here, "../data/mealplanner.sqlite");
const port = Number(process.env.PORT ?? 4001);

mkdirSync(dirname(dbPath), { recursive: true });
const catalogue = loadCatalogue(catalogueDir); // throws a clear message if missing (AD-16)
const app = buildApp({ catalogue, store: new PlanStore(dbPath) });
await app.listen({ port, host: "127.0.0.1" });
console.log(`backend listening on http://127.0.0.1:${port} (${catalogue.size} recipes)`);
