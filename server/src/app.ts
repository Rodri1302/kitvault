import { ExpressAuth } from "@auth/express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { authConfig } from "./config/auth.js";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();

  // Needed so Auth.js detects the correct protocol behind a proxy (Render, Railway...).
  app.set("trust proxy", true);
  app.disable("x-powered-by");

  app.use(helmet());

  // The React app runs on another origin (http://localhost:5173), so CORS must
  // allow that exact origin and allow cookies (credentials) to be sent.
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  );

  // Auth.js routes: /auth/signin, /auth/signout, /auth/session, /auth/csrf,
  // /auth/providers, /auth/callback/:provider ...
  app.use("/auth/*", ExpressAuth(authConfig));

  app.use(express.json({ limit: "100kb" }));

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
