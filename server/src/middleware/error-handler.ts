import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

/** Any request that did not match a route ends here -> 404. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

/** Errors thrown by express.json() when the body is not valid JSON or too big. */
function getBodyParserError(err: unknown): { status: number; message: string } | null {
  if (typeof err !== "object" || err === null || !("type" in err)) return null;
  const { type } = err as { type?: unknown };
  if (type === "entity.parse.failed")
    return { status: 400, message: "Malformed JSON in request body" };
  if (type === "entity.too.large") return { status: 413, message: "Request body is too large" };
  return null;
}

/**
 * Central error handler. Every error response has the same JSON shape:
 *   { "error": "message", "details"?: { field: ["message", ...] } }
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  // Invalid body or query string
  if (err instanceof ZodError) {
    const { fieldErrors, formErrors } = err.flatten();
    res.status(400).json({ error: formErrors[0] ?? "Validation failed", details: fieldErrors });
    return;
  }

  // Errors we threw on purpose (401, 403, 404, 409...)
  if (err instanceof HttpError) {
    res
      .status(err.status)
      .json(err.details ? { error: err.message, details: err.details } : { error: err.message });
    return;
  }

  // Known database errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      res.status(404).json({ error: "Resource not found" });
      return;
    }
    if (err.code === "P2002") {
      res.status(409).json({ error: "A record with that value already exists" });
      return;
    }
    if (err.code === "P2003") {
      res.status(400).json({ error: "A related record does not exist" });
      return;
    }
  }

  const bodyError = getBodyParserError(err);
  if (bodyError) {
    res.status(bodyError.status).json({ error: bodyError.message });
    return;
  }

  // Anything else is a bug: log it, but never leak internals to the client.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
