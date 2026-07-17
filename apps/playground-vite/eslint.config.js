import uds from "@uds/eslint-config";
import tseslint from "typescript-eslint";

/**
 * Day-one product lint: ban dual UI kits on TS/TSX feature code.
 * Type safety remains `pnpm typecheck`.
 */
export default tseslint.config(
  {
    ignores: ["dist/**", "node_modules/**"],
  },
  ...uds.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
  },
);
