import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`KitVault API running on http://localhost:${env.PORT}`);
  console.log(`  REST API:   http://localhost:${env.PORT}/api`);
  console.log(`  Auth.js:    http://localhost:${env.PORT}/auth`);
  console.log(`  CORS for:   ${env.CLIENT_URL}`);
});

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down...`);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
