import path from "node:path";

import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

// Storybook loads main.ts via CJS interop — prefer __dirname over import.meta.
const monorepoRoot = path.resolve(__dirname, "../../..");

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-a11y",
    "@storybook/addon-links",
    "@storybook/addon-interactions",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    autodocs: "tag",
  },
  async viteFinal(config) {
    return mergeConfig(config, {
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          "@uds/react/icons": path.resolve(
            monorepoRoot,
            "packages/react/src/icons/status.tsx",
          ),
          "@uds/react/ui": path.resolve(monorepoRoot, "packages/react/src/ui/index.ts"),
          "@uds/react": path.resolve(monorepoRoot, "packages/react/src/index.ts"),
        },
      },
      server: {
        fs: {
          allow: [monorepoRoot],
        },
      },
      optimizeDeps: {
        exclude: ["@uds/react", "@uds/css", "@uds/tailwind"],
      },
    });
  },
};

export default config;
