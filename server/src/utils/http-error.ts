/** Field name -> list of messages (same shape as Zod's `fieldErrors`). */
export type ErrorDetails = Record<string, string[] | undefined>;

/**
 * An error that already knows which HTTP status it should produce.
 * Thrown from services/controllers and turned into JSON by the error handler.
 */
export class HttpError extends Error {
  readonly status: number;
  readonly details?: ErrorDetails;

  constructor(status: number, message: string, details?: ErrorDetails) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}
