import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";

/**
 * Validates `req.body` with a Zod schema.
 * On success the body is replaced by the parsed (cleaned) data,
 * on failure the ZodError is passed to the error handler (-> 400).
 */
export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      next(result.error);
      return;
    }
    req.body = result.data;
    next();
  };
}
