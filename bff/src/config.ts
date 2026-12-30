/** Addresses and limits come from configuration (spine AD-9, AD-16, AD-17). */
export interface Config {
  port: number;
  backendUrl: string;
  /** The BFF waits at most this long for the backend, then answers SAVE_FAILED (AD-16). */
  backendTimeoutMs: number;
}

function positiveInteger(name: string, value: string | undefined, fallback: number): number {
  const parsed = value === undefined || value === "" ? fallback : Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) throw new Error(`${name} must be a positive whole number, got "${value}".`);
  return parsed;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: positiveInteger("BFF_PORT", env.BFF_PORT, 4000),
    backendUrl: (env.BACKEND_URL ?? "http://localhost:5000").replace(/\/+$/, ""),
    backendTimeoutMs: positiveInteger("BACKEND_TIMEOUT_MS", env.BACKEND_TIMEOUT_MS, 5000),
  };
}
