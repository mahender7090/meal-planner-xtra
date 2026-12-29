import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // During development, "npx vite mobile-app" shows each change at once and sends the calls to the running BFF.
  server: { proxy: { "/api": "http://127.0.0.1:3003" } },
});
