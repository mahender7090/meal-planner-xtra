import { loadConfig } from "./config.ts";
import { createBff } from "./server.ts";

const config = loadConfig();
// Localhost only (AD-8). A physical device reaches the laptop through port forwarding (AD-17).
createBff(config).listen(config.port, "127.0.0.1", () => {
  console.log(`BFF listening on http://localhost:${config.port}/graphql, backend ${config.backendUrl}`);
});
