import { defineConfig, configDefaults } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    css: true,
    include: ["tests/**/*.{test,spec}.{ts,tsx}"],
    exclude: [...configDefaults.exclude],
    onUnhandledRejection: "warn", // Suppress unhandled rejections warnings
    resolveSnapshotPath: (testPath, snapExtension) => {
      return path.join(
        path.dirname(testPath),
        "../__snapshots__",
        path.basename(testPath) + snapExtension,
      );
    },
    coverage: {
      provider: "v8",
      reportsDirectory: path.resolve(__dirname, "./coverage"),
      reporter: ["text", "json", "html"],
      include: ["src/**/*"],
      enabled: true,
    },
  },
});
