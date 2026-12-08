import type { Request, Response } from "express";
import type { RegisterInput } from "../schemas/user.schema.js";
import * as userService from "../services/user.service.js";

/** POST /api/register - creates an account (sign-in is then done through Auth.js). */
export async function register(req: Request, res: Response) {
  const user = await userService.registerUser(req.body as RegisterInput);
  res.status(201).json(user);
}

/** GET /api/me - the user attached by `requireAuth` (shows the session works on the backend). */
export async function me(req: Request, res: Response) {
  res.json(req.user);
}
