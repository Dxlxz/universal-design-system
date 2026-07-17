/**
 * @uds/eslint-config — flat config export.
 *
 * Bans raw UI kit imports so product code goes through `@uds/react` (or `.uds-*`).
 *
 * @example
 * // eslint.config.js
 * import uds from "@uds/eslint-config";
 * export default [...uds.configs.recommended];
 */

/** @type {import("eslint").Linter.Config[]} */
const recommended = [
  {
    name: "uds/ban-raw-ui-kits",
    files: ["**/*.{js,jsx,ts,tsx}"],
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      // Allow inside the design system packages themselves
      "**/packages/react/**",
      "**/packages/css/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@heroui/react",
              message:
                "Do not import HeroUI in product code. Use @uds/react facade components.",
            },
            {
              name: "@heroui/system",
              message:
                "Do not import HeroUI in product code. Use @uds/react facade components.",
            },
            {
              name: "@mui/material",
              message:
                "Do not import MUI in product code. Use @uds/react facade components.",
            },
            {
              name: "antd",
              message:
                "Do not import Ant Design in product code. Use @uds/react facade components.",
            },
            {
              name: "@chakra-ui/react",
              message:
                "Do not import Chakra in product code. Use @uds/react facade components.",
            },
          ],
          patterns: [
            {
              group: ["@heroui/*"],
              message:
                "Do not import HeroUI packages in product code. Use @uds/react.",
            },
            {
              group: ["@mui/*"],
              message:
                "Do not import MUI packages in product code. Use @uds/react.",
            },
            {
              group: ["@radix-ui/*"],
              message:
                "Do not import raw Radix in feature code. Use @uds/react facade components.",
            },
            {
              group: ["@chakra-ui/*"],
              message:
                "Do not import Chakra packages in product code. Use @uds/react.",
            },
          ],
        },
      ],
    },
  },
];

export default {
  configs: {
    recommended,
  },
};

export { recommended };
