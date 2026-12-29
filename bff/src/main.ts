import { httpBackend } from "./backend-client.js";
import { buildServer } from "./server.js";

const port = Number(process.env.PORT ?? 4000);
const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:4001";
const app = await buildServer(httpBackend(backendUrl));
// All interfaces, so a phone on the same network can reach it (AD-10).
await app.listen({ port, host: "0.0.0.0" });
console.log(`bff listening on :${port}, backend ${backendUrl}`);
