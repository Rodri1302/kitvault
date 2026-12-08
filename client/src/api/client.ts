/** Base URL of the Express API (cookies are sent with every request). */
export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(
  /\/+$/,
  "",
);

export type ErrorDetails = Record<string, string[] | undefined>;

/** Error thrown for any non-2xx response. `status` is 0 when the server is unreachable. */
export class ApiError extends Error {
  readonly status: number;
  readonly details?: ErrorDetails;

  constructor(message: string, status: number, details?: ErrorDetails) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }

  /** First message for every field, e.g. { title: "Title is required" } */
  get fieldErrors(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [field, messages] of Object.entries(this.details ?? {})) {
      if (messages?.[0]) result[field] = messages[0];
    }
    return result;
  }
}

// Called when the API answers 401 (session expired / signed out in another tab).
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      credentials: "include", // send the Auth.js session cookie
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the API running?", 0);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const { error, details } = (body ?? {}) as { error?: string; details?: ErrorDetails };
    if (response.status === 401) unauthorizedHandler?.();
    throw new ApiError(
      error ?? `Request failed with status ${response.status}`,
      response.status,
      details,
    );
  }

  return body as T;
}
