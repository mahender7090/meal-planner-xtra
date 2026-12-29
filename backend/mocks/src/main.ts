import { buildMocks } from "./app.ts";
import { EXERCISE_RECIPES_FOLDER, readRecipes } from "./recipes.ts";

const app = buildMocks(readRecipes(EXERCISE_RECIPES_FOLDER), true);
await app.listen({ host: "127.0.0.1", port: Number(process.env.MOCKS_PORT ?? 3002) });
