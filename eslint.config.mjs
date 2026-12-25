import js from "@eslint/js";
import globals from "globals";

// ESLint hunts bugs and bad habits; formatting belongs to Prettier, so no stylistic rules here
export default [
  { ignores: ["dist/", "local/"] },
  js.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      "no-var": "error",
      eqeqeq: "error",
    },
  },
];
