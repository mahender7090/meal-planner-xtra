import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import { GraphQLError } from "graphql";
import { createYoga } from "graphql-yoga";
import { BackendClient, BackendError } from "./backend-client.ts";
import type { Config } from "./config.ts";
import { buildSchema, type Context } from "./schema.ts";

/** One structured line per request with a request id; no recipe bodies. */
function log(fields: Record<string, unknown>) {
  console.log(JSON.stringify({ time: new Date().toISOString(), tier: "bff", ...fields }));
}

interface RequestInfo { requestId: string; started: number }

export function createBff(config: Config, backend = new BackendClient(config)): Server {
  const infos = new WeakMap<Request, RequestInfo>();
  const yoga = createYoga<object, Context>({
    schema: buildSchema(backend),
    graphqlEndpoint: "/graphql",
    landingPage: false,
    logging: false,
    // Backend and GraphQL errors carry safe messages; anything else (a bug) is masked.
    maskedErrors: { maskError: (error, message) => (error instanceof GraphQLError || error instanceof BackendError ? error : new Error(message)) },
    context: ({ request }) => ({ requestId: infos.get(request)?.requestId ?? randomUUID().replaceAll("-", "").slice(0, 12) }),
    plugins: [{
      onRequest({ request }) {
        const requestId = request.headers.get("x-request-id") ?? randomUUID().replaceAll("-", "").slice(0, 12);
        infos.set(request, { requestId, started: Date.now() });
      },
      onResponse({ request, response }) {
        const info = infos.get(request);
        response.headers.set("x-request-id", info?.requestId ?? "");
        log({ requestId: info?.requestId, method: request.method, path: new URL(request.url).pathname, status: response.status, ms: Date.now() - (info?.started ?? Date.now()) });
      },
    }],
  });
  return createServer(yoga);
}
