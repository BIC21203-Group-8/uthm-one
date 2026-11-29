import { FlatCompat } from "@eslint/eslintrc";
import tseslint from "typescript-eslint";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

export default tseslint.config(
  { ignores: [".next", "generated"] },
  ...compat.extends("next/core-web-vitals"),
  ...tseslint.configs.recommended,

  // Your page folders: `any` is allowed, but read data through ~/shared/data, not Prisma.
  {
    files: ["src/app/**/*.ts", "src/app/**/*.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["~/server/db", "**/generated/prisma"],
              message: "Use the helpers in ~/shared/data instead.",
            },
          ],
        },
      ],
    },
  },
);
