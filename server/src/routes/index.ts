import { Router } from "express";
import { shirtRouter } from "./shirt.routes.js";
import { teamRouter } from "./team.routes.js";
import { userRouter } from "./user.routes.js";

/** Everything mounted under /api */
export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

apiRouter.use(userRouter); // POST /api/register, GET /api/me
apiRouter.use("/shirts", shirtRouter);
apiRouter.use("/teams", teamRouter);
