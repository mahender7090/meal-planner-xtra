import { createServer } from 'node:http';
import { loadConfig } from './config';
import { createBff } from './server';

const cfg = loadConfig();
createServer(createBff(cfg)).listen(cfg.port, () => {
  console.log(`BFF on http://localhost:${cfg.port}/graphql, backend ${cfg.backendUrl}`);
});
