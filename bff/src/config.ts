export interface Config {
  port: number;
  backendUrl: string;
  /** AD-16: the BFF waits at most this long for the backend, then answers SAVE_FAILED. */
  backendTimeoutMs: number;
}

function positiveInt(name: string, raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) throw new Error(`${name} must be a positive whole number, got "${raw}"`);
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: positiveInt('BFF_PORT', env.BFF_PORT, 4000),
    backendUrl: (env.BACKEND_URL ?? 'http://localhost:5000').replace(/\/+$/, ''),
    backendTimeoutMs: positiveInt('BACKEND_TIMEOUT_MS', env.BACKEND_TIMEOUT_MS, 5000),
  };
}
