import { Router } from "express";
import * as shirtController from "../controllers/shirt.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validateBody } from "../middleware/validate.js";
import { createShirtSchema, updateShirtSchema } from "../schemas/shirt.schema.js";
import { asyncHandler } from "../utils/async-handler.js";

export const shirtRouter = Router();

// Every shirt route requires a signed-in user.
shirtRouter.use(requireAuth);

shirtRouter.get("/", asyncHandler(shirtController.list));
shirtRouter.get("/:id", asyncHandler(shirtController.getById));
shirtRouter.post("/", validateBody(createShirtSchema), asyncHandler(shirtController.create));
shirtRouter.put("/:id", validateBody(createShirtSchema), asyncHandler(shirtController.replace));
shirtRouter.patch("/:id", validateBody(updateShirtSchema), asyncHandler(shirtController.update));
shirtRouter.delete("/:id", asyncHandler(shirtController.remove));
