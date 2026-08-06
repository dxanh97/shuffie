import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["build/**", ".react-router/**", "node_modules/**"],
  },

  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  react.configs.flat.recommended,
  react.configs.flat["jsx-runtime"],
  reactHooks.configs.flat["recommended-latest"],
  jsxA11y.flatConfigs.recommended,

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      /* the codebase leans on inference; only unused *values* are a smell */
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrors: "none",
          ignoreRestSiblings: true,
        },
      ],
      /* props are typed by interfaces, not runtime propTypes */
      "react/prop-types": "off",
      /* dialogs focus their first field on open, which is the point of them */
      "jsx-a11y/no-autofocus": "off",
      /* `void promise` is the house style for deliberately unawaited writes */
      "@typescript-eslint/no-confusing-void-expression": "off",
      /* optional booleans read better with `||`; undefined and false are alike */
      "@typescript-eslint/prefer-nullish-coalescing": [
        "error",
        { ignorePrimitives: { boolean: true } },
      ],
    },
  },

  {
    files: ["**/*.config.{js,ts}", "react-router.config.ts"],
    extends: [tseslint.configs.disableTypeChecked],
  },

  /* keep formatting decisions in Prettier alone */
  prettier,
);
