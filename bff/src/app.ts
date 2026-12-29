import express from "express";
import { createHandler } from "graphql-http/lib/use/express";
import type { BackendClient } from "./backend-client.ts";
import { createRoot, schema } from "./views/graphql.ts";

export function createApp(backend: BackendClient) {
  const app = express();
  // POST /api/graphql is the only address the screen uses (AD-9).
  app.all("/api/graphql", createHandler({ schema, rootValue: createRoot(backend) }));
  app.use((_req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "That address doesn't exist." } });
  });
  return app;
}
