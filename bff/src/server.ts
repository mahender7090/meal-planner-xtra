import { createApp } from "./app.ts";
import { createBackendClient } from "./backend-client.ts";

const port = Number(process.env.BFF_PORT ?? 3000);
const backendUrl = process.env.BACKEND_URL ?? "http://localhost:3001";
createApp(createBackendClient(backendUrl)).listen(port, () => console.log(`bff on :${port} -> ${backendUrl}`));
