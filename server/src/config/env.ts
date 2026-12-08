import "dotenv/config";
import { z } from "zod";

/**
 * All environment variables are validated once at startup,
 * so the app fails fast with a clear message if something is missing.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  AUTH_SECRET: z
    .string({ required_error: "AUTH_SECRET is required" })
    .min(32, "AUTH_SECRET must be at least 32 characters long"),
  CLIENT_URL: z
    .string()
    .url("CLIENT_URL must be a valid URL, e.g. http://localhost:5173")
    .default("http://localhost:5173")
    .transform((url) => url.replace(/\/+$/, "")),
  AUTH_GITHUB_ID: z.string().optional(),
  AUTH_GITHUB_SECRET: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  console.error("Copy .env.example to server/.env and fill in the values.");
  process.exit(1);
}

export const env = parsed.data;

/** GitHub sign-in is only enabled when both OAuth variables are set. */
export const isGitHubEnabled = Boolean(env.AUTH_GITHUB_ID && env.AUTH_GITHUB_SECRET);
