/** Signals that another service did not give a usable answer. */
export class ServiceUnavailableError extends Error {
  /**
   * @param url The address that was called.
   * @param cause The original problem, for example a refused connection.
   */
  constructor(url: string, cause: unknown) {
    super(`No usable answer from ${url}`, { cause });
    this.name = "ServiceUnavailableError";
  }
}

/** The settings of one call to another service. */
export interface CallOptions {
  /** The id that connects the log lines of all services for one request of the user. */
  correlationId: string;
  /** The longest time to wait for an answer, in milliseconds. */
  timeoutMs: number;
}

/** The answer of another service. The status can also be an error status. */
export interface ServiceAnswer {
  status: number;
  body: unknown;
}

/**
 * Sends a request to another service and reads the JSON answer.
 *
 * @param method The HTTP method.
 * @param url The address to call.
 * @param options The correlation id and the longest time to wait.
 * @param content The content to send as JSON, or undefined to send nothing.
 * @returns The status and the JSON content of the answer.
 * @throws ServiceUnavailableError when the service is down, is too slow, or does not answer with JSON.
 */
export async function callService(
  method: "GET" | "PUT" | "PATCH" | "DELETE" | "POST",
  url: string,
  options: CallOptions,
  content?: unknown,
): Promise<ServiceAnswer> {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        "x-correlation-id": options.correlationId,
        ...(content === undefined ? {} : { "content-type": "application/json" }),
      },
      body: content === undefined ? null : JSON.stringify(content),
      signal: AbortSignal.timeout(options.timeoutMs),
    });
    return { status: response.status, body: await response.json() };
  } catch (error) {
    throw new ServiceUnavailableError(url, error);
  }
}

/**
 * Reads JSON from another service.
 *
 * @param url The address to call.
 * @param options The correlation id and the longest time to wait.
 * @returns The JSON content of the answer.
 * @throws ServiceUnavailableError when the service gives no usable answer or an error status.
 */
export async function getJson<Body>(url: string, options: CallOptions): Promise<Body> {
  const answer = await callService("GET", url, options);
  if (answer.status !== 200) {
    throw new ServiceUnavailableError(url, new Error(`Status ${answer.status}`));
  }
  return answer.body as Body;
}
