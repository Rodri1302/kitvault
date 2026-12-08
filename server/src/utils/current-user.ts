import type { Request } from "express";
import { HttpError } from "./http-error.js";

/** Returns the id of the signed-in user (set by the `requireAuth` middleware). */
export function getCurrentUserId(req: Request): string {
  if (!req.user) {
    throw new HttpError(401, "Unauthorized: please sign in");
  }
  return req.user.id;
}
