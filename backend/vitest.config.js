import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.js"],
    fileParallelism: false, // the test files share one test database → one file at a time
    testTimeout: 30000,     // MongoDB Atlas can be slow from home
    hookTimeout: 30000,
  },
});
