import { Router } from "express";
import * as teamController from "../controllers/team.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validateBody } from "../middleware/validate.js";
import { createTeamSchema } from "../schemas/team.schema.js";
import { asyncHandler } from "../utils/async-handler.js";

export const teamRouter = Router();

teamRouter.use(requireAuth);

teamRouter.get("/", asyncHandler(teamController.list));
teamRouter.post("/", validateBody(createTeamSchema), asyncHandler(teamController.create));
