/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { prepaintScript } from "./src/interfaces/registry.ts";

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    tailwindcss(),
    react(),
    // the palette and the interface are set before the first paint, by a script made from the registry (kit F24, F25)
    {
      name: "palette-prepaint",
      transformIndexHtml: (html) => html.replace("<!-- palette-prepaint -->", `<script>${prepaintScript()}</script>`),
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}", "scripts/ingest/lib/**/*.test.ts", "scripts/ingest/deploy/**/*.test.ts", "scripts/ingest/rosters.test.ts"],
    css: false,
    // a case's time limit sized for a loaded machine, not an idle one: the edge runners' cases import a function's
    // whole code afresh (vi.resetModules), 0.4 s for the file alone, and past Vitest's 5 s default with the load at 25
    // (2026-12-20) and at 226 (2026-12-19, another session's gate). A hung case still fails, 25 s later.
    testTimeout: 30_000,
    // a unit test never reaches the database: the client is built on placeholder values, so the suite runs in a
    // tree with no .env (a builder's worktree). The browser suite sets its own (e2e/fixtures/postgrest.ts).
    env: {
      VITE_SUPABASE_URL: "http://localhost:54321",
      VITE_SUPABASE_PUBLISHABLE_KEY: "unit-test-placeholder",
    },
  },
});
