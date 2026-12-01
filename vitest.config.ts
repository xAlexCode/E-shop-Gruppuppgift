import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

// Vitest doesn't read .env by itself. loadEnv loads every variable from it
// (the third argument "" means: not only those starting with VITE_).
export default defineConfig(({ mode }) => ({
  test: {
    env: loadEnv(mode, process.cwd(), ""),
    // The tests share one dev server, which renders one page at a time.
    // Running the files one by one keeps each request from waiting behind the others.
    fileParallelism: false,
  },
}));