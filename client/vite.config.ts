import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // Must match CLIENT_URL in the server .env (CORS + cookies).
    port: 5173,
    strictPort: true,
  },
});
