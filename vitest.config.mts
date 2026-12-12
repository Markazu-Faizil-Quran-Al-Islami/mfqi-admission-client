import path from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const alias = {
  "@": path.resolve(import.meta.dirname, "src"),
  // "server-only" throws outside a React Server Components build; tests run plain Node.
  "server-only": path.resolve(import.meta.dirname, "tests/stubs/server-only.ts"),
  // next/font is compiled by Next.js; under Vitest the families are plain functions.
  "next/font/google": path.resolve(import.meta.dirname, "tests/stubs/next-font-google.ts"),
};

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts", "tests/content/**/*.test.ts"],
        },
      },
      {
        // The design-system components, rendered in jsdom.
        plugins: [react()],
        resolve: { alias },
        test: {
          name: "components",
          environment: "jsdom",
          include: ["tests/components/**/*.test.{ts,tsx}"],
          setupFiles: ["tests/components/setup.ts"],
        },
      },
      {
        resolve: { alias },
        test: {
          // docs/05-DATABASE.md checks against the real migrations, in PGlite.
          name: "db",
          environment: "node",
          include: ["tests/db/**/*.test.ts"],
          globalSetup: ["tests/db/global-setup.ts"],
          testTimeout: 60_000,
          hookTimeout: 120_000,
        },
      },
    ],
  },
});
