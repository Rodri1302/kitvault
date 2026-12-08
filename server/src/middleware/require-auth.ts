import { getSession } from "@auth/express";
import { authConfig } from "../config/auth.js";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/async-handler.js";
import { HttpError } from "../utils/http-error.js";

/**
 * Auth guard for protected API routes.
 * Reads the Auth.js session cookie; responds 401 if there is no valid session.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const session = await getSession(req, authConfig);
  const userId = session?.user?.id;

  if (!userId) {
    throw new HttpError(401, "Unauthorized: please sign in");
  }

  // The session is a JWT, so make sure the user still exists in the database.
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true },
  });

  if (!user) {
    throw new HttpError(401, "Unauthorized: user no longer exists");
  }

  req.user = user;
  next();
});
