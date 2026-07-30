import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "tsup";

const USE_CLIENT = '"use client";\n';

function prependUseClient(dir: string) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) {
      prependUseClient(file);
      continue;
    }
    if (!name.endsWith(".js")) continue;
    const src = readFileSync(file, "utf8");
    if (src.startsWith(USE_CLIENT) || src.startsWith("'use client'")) continue;
    // Strip any mid-file leftover and prepend once at the top for Next.js.
    const cleaned = src.replace(/^["']use client["'];\r?\n/gm, "");
    writeFileSync(file, USE_CLIENT + cleaned);
  }
}

export default defineConfig({
  entry: {
    index: "src/index.ts",
    ui: "src/ui/index.ts",
    "icons/status": "src/icons/status.tsx",
  },
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: false,
  treeshake: true,
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "tailwindcss",
    "@uds/css",
  ],
  async onSuccess() {
    prependUseClient("dist");
  },
});
