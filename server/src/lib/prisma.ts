import { PrismaClient } from "@prisma/client";
import { env } from "../config/env.js";

/** Single Prisma client shared by the whole app. */
export const prisma = new PrismaClient({
  log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});
