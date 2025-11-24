import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import dotenv from "dotenv";
import tailwindcss from "@tailwindcss/vite";

dotenv.config({ path: ".env.test" });

export default defineConfig({
  plugins: [react(), tailwindcss()],

  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: [
      "./vitest.setup.ts",
      "./src/lib/loadEnv.ts",
      "./src/test-utils/msw/setup.ts",
    ],
    isolate: false,
    css: false,
    clearMocks: true,
    restoreMocks: true,
    mockReset: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      all: true,
      include: ["src/app/api/**", "src/app/components/projects/**/*.{ts,tsx}"],
      exclude: ["**/__tests__/**", "node_modules", "src/app/api/admin/**"],
      thresholds: {
        lines: 90,
        statements: 90,
        functions: 85,
        branches: 85,
        "src/lib/validation/auth.ts": {
          lines: 100,
          functions: 100,
          statements: 100,
          branches: 100,
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
});
