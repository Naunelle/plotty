import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves this project from /plotty/.
  base: "/plotty/",
  staged: {
    "*": "vp check --fix",
  },
  // The prototype is the original file and must never be reformatted.
  fmt: {
    ignorePatterns: ["prototype/**"],
  },
  lint: {
    ignorePatterns: ["prototype/**"],
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
      // Project rule: everything is typed. See CLAUDE.md.
      "typescript/no-explicit-any": "error",
      "typescript/ban-ts-comment": "error",
      "vite-plus/prefer-vite-plus-imports": "error",
      "vite-plus/vitest-matcher-types": "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
  },
  plugins: lazyPlugins(() => [react()]),
});
