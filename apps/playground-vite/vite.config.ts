import path from "node:path";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Prefer source when developing the facade; dist remains the published entry.
      "@uds/react": path.resolve(__dirname, "../../packages/react/src/index.ts"),
    },
  },
  server: {
    port: 5173,
    fs: {
      allow: [path.resolve(__dirname, "../..")],
    },
    // Day-one full-stack: UI → same-origin /api → @uds/api :8787 (no CORS pain)
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ""),
      },
    },
  },
  optimizeDeps: {
    exclude: ["@uds/react", "@uds/css", "@uds/tailwind"],
  },
});
