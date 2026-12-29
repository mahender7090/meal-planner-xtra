import { fileURLToPath } from "node:url";
import { buildBff } from "./app.ts";

const mocksUrl = `http://127.0.0.1:${process.env.MOCKS_PORT ?? 3002}`;

const app = buildBff(
  {
    identityUrl: process.env.IDENTITY_URL ?? mocksUrl,
    recipesUrl: process.env.RECIPES_URL ?? mocksUrl,
    planningUrl: process.env.PLANNING_URL ?? `http://127.0.0.1:${process.env.PLANNING_PORT ?? 3001}`,
    timeoutMs: 2000,
    userAppFolder: fileURLToPath(new URL("../../mobile-app/dist", import.meta.url)),
  },
  true,
);
await app.listen({ host: "127.0.0.1", port: Number(process.env.BFF_PORT ?? 3003) });
