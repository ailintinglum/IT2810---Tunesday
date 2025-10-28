import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    dir: "tests",
    coverage: {
      enabled: false,
    },
    reporters: ["default"],
  },
});
