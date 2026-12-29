/** Signals that a service behind the BFF did not give a usable answer. */
export class UpstreamUnavailableError extends Error {
  /**
   * @param url The address that the BFF called.
   * @param cause The original problem, for example a refused connection.
   */
  constructor(url: string, cause: unknown) {
    super(`No usable answer from ${url}`, { cause });
    this.name = "UpstreamUnavailableError";
  }
}

/** The settings that are the same for each call that belongs to one request of the user app. */
export interface CallOptions {
  /** The id that connects the log lines of all services for one request. */
  correlationId: string;
  /** The longest time to wait for an answer, in milliseconds. */
  timeoutMs: number;
}

/**
 * Reads JSON from a service behind the BFF.
 *
 * @param url The address to call.
 * @param options The correlation id and the longest time to wait.
 * @returns The JSON content of the answer.
 * @throws UpstreamUnavailableError when the service is down, is too slow, or returns an error.
 */
export async function getJson<Body>(url: string, options: CallOptions): Promise<Body> {
  try {
    const response = await fetch(url, {
      headers: { "x-correlation-id": options.correlationId },
      signal: AbortSignal.timeout(options.timeoutMs),
    });
    if (!response.ok) {
      throw new Error(`Status ${response.status}`);
    }
    return (await response.json()) as Body;
  } catch (error) {
    throw new UpstreamUnavailableError(url, error);
  }
}
