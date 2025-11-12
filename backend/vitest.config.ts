import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    dir: "tests",
    coverage: {
      enabled: false,
    },
    reporters: ["default"],
    resolveSnapshotPath: (testPath, snapExtension) => {
      return path.join(
        path.dirname(testPath),
        "__snapshots__",
        path.basename(testPath) + snapExtension,
      );
    },
  },
});
