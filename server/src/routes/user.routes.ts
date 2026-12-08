import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { validateBody } from "../middleware/validate.js";
import { registerSchema } from "../schemas/user.schema.js";
import { asyncHandler } from "../utils/async-handler.js";

export const userRouter = Router();

userRouter.post("/register", validateBody(registerSchema), asyncHandler(userController.register));
userRouter.get("/me", requireAuth, asyncHandler(userController.me));
