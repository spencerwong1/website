import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: [".claude/", "playwright-report/", "test-results/"] },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: { sourceType: "script", globals: globals.browser },
    // Top-level names in a classic script are globals, so only check inside functions.
    rules: { "no-unused-vars": ["error", { vars: "local" }] },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
