import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

// Vitest doesn't read .env by itself. loadEnv loads every variable from it
// (the third argument "" means: not only those starting with VITE_).
export default defineConfig(({ mode }) => ({
  test: {
    env: loadEnv(mode, process.cwd(), ""),
  },
}));
