import { beforeEach, describe, expect, it, vi } from "vitest";
import { __testables } from "@/apollo/client";

/**
 * Comprehensive test suite for Apollo client covering:
 * - Happy paths: normal URI construction, path normalization, port resolution
 * - Error paths: error logging, edge cases
 * - Edge cases: various environment configurations, pagination merging
 */
const { normalisePath, resolvePort, computeGraphQLUri, logLinkErrors, mergeSongPages } =
  __testables;

type Env = ImportMeta["env"];

const baseEnv = (): Env =>
  ({
    BASE_URL: "/",
    DEV: true,
    PROD: false,
    SSR: false,
    MODE: "test",
    VITE_GRAPHQL_PORT: undefined,
    VITE_GRAPHQL_PATH: undefined,
    VITE_GRAPHQL_URI: undefined,
  }) as Env;

describe("apollo client helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Happy paths", () => {
    it("normalises paths to ensure a single leading slash and falls back to /graphql", () => {
      expect(normalisePath(undefined)).toBe("/graphql");
      expect(normalisePath("")).toBe("/graphql");
      expect(normalisePath("   ")).toBe("/graphql");
      expect(normalisePath("stats")).toBe("/stats");
      expect(normalisePath("/songs")).toBe("/songs");
    });

    it("resolves the configured port unless production forces the default", () => {
      const nonProdEnv = baseEnv();
      nonProdEnv.VITE_GRAPHQL_PORT = " 4000 ";
      expect(resolvePort(nonProdEnv)).toBe("4000");

      const prodEnv = baseEnv();
      prodEnv.PROD = true;
      prodEnv.DEV = false;
      prodEnv.VITE_GRAPHQL_PORT = "4200";
      expect(resolvePort(prodEnv)).toBe("3001");
    });

    it("prefers an explicit URI during development", () => {
      const env = baseEnv();
      env.VITE_GRAPHQL_URI = "https://example.dev/graphql";
      expect(computeGraphQLUri(env)).toBe("https://example.dev/graphql");
    });

    it("constructs a localhost URI when no explicit override exists", () => {
      const env = baseEnv();
      env.VITE_GRAPHQL_PORT = "5555";
      env.VITE_GRAPHQL_PATH = "api";
      expect(computeGraphQLUri(env)).toBe("http://localhost:5555/api");
    });

    it("derives the production URI from window location when available", () => {
      const env = baseEnv();
      env.DEV = false;
      env.PROD = true;
      env.VITE_GRAPHQL_PORT = "3001";
      env.VITE_GRAPHQL_PATH = "/graph";

      expect(computeGraphQLUri(env, { protocol: "https:", hostname: "songs.test" })).toBe(
        "https://songs.test:3001/graph",
      );
    });

    it("merges song pages while preserving older entries", () => {
      const merged = mergeSongPages<{ id: number }>(
        { songs: [{ id: 1 }], totalCount: 10, hasNextPage: true },
        { songs: [{ id: 2 }], totalCount: 10, hasNextPage: false },
      );
      expect(merged.songs).toEqual([{ id: 1 }, { id: 2 }]);
      expect(merged.hasNextPage).toBe(false);
      expect(merged.totalCount).toBe(10);
    });
  });

  describe("Error paths", () => {
    it("logs GraphQL and network errors via the shared handler", () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      logLinkErrors({
        graphQLErrors: [{ message: "boom" } as never],
        networkError: new Error("offline"),
      });
      expect(spy).toHaveBeenCalledWith("[GraphQL]", [{ message: "boom" }]);
      expect(spy).toHaveBeenCalledWith("[Network]", expect.anything());
      spy.mockRestore();
    });

    it("handles missing GraphQL errors gracefully", () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      logLinkErrors({
        graphQLErrors: undefined,
        networkError: new Error("offline"),
      });
      expect(spy).toHaveBeenCalledWith("[Network]", expect.anything());
      expect(spy).not.toHaveBeenCalledWith("[GraphQL]", expect.anything());
      spy.mockRestore();
    });

    it("handles missing network errors gracefully", () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      logLinkErrors({
        graphQLErrors: [{ message: "boom" } as never],
        networkError: undefined,
      });
      expect(spy).toHaveBeenCalledWith("[GraphQL]", [{ message: "boom" }]);
      expect(spy).not.toHaveBeenCalledWith("[Network]", expect.anything());
      spy.mockRestore();
    });

    it("handles empty GraphQL errors array", () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      logLinkErrors({
        graphQLErrors: [],
        networkError: undefined,
      });
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("falls back to a relative URI when there is no window in production", () => {
      const env = baseEnv();
      env.DEV = false;
      env.PROD = true;
      env.VITE_GRAPHQL_PORT = "";
      env.VITE_GRAPHQL_PATH = "/graph";

      expect(computeGraphQLUri(env, null)).toBe(":3001/graph");
    });

    it("handles paths with multiple slashes", () => {
      expect(normalisePath("///graphql")).toBe("///graphql");
      expect(normalisePath("//api//v1")).toBe("//api//v1");
    });

    it("handles paths with trailing slashes", () => {
      expect(normalisePath("graphql/")).toBe("/graphql/");
      expect(normalisePath("/api/")).toBe("/api/");
    });

    it("handles very long paths", () => {
      const longPath = "/" + "a".repeat(1000);
      expect(normalisePath(longPath)).toBe(longPath);
    });

    it("handles special characters in paths", () => {
      expect(normalisePath("/api/v1/graphql")).toBe("/api/v1/graphql");
      expect(normalisePath("api-v2")).toBe("/api-v2");
    });

    it("handles port with whitespace", () => {
      const env = baseEnv();
      env.VITE_GRAPHQL_PORT = "  4000  ";
      expect(resolvePort(env)).toBe("4000");
    });

    it("handles empty port string", () => {
      const env = baseEnv();
      env.VITE_GRAPHQL_PORT = "";
      expect(resolvePort(env)).toBe("3001");
    });

    it("handles undefined port", () => {
      const env = baseEnv();
      env.VITE_GRAPHQL_PORT = undefined;
      expect(resolvePort(env)).toBe("3001");
    });

    it("handles URI with whitespace", () => {
      const env = baseEnv();
      env.VITE_GRAPHQL_URI = "  https://example.com/graphql  ";
      expect(computeGraphQLUri(env)).toBe("https://example.com/graphql");
    });

    it("handles mergeSongPages with empty existing data", () => {
      const merged = mergeSongPages<{ id: number }>(
        { songs: [], totalCount: 0, hasNextPage: false },
        { songs: [{ id: 1 }, { id: 2 }], totalCount: 2, hasNextPage: false },
      );
      expect(merged.songs).toEqual([{ id: 1 }, { id: 2 }]);
      expect(merged.totalCount).toBe(2);
    });

    it("handles mergeSongPages with empty incoming data", () => {
      const merged = mergeSongPages<{ id: number }>(
        { songs: [{ id: 1 }], totalCount: 1, hasNextPage: true },
        { songs: [], totalCount: 1, hasNextPage: false },
      );
      expect(merged.songs).toEqual([{ id: 1 }]);
      expect(merged.totalCount).toBe(1);
    });

    it("handles mergeSongPages with undefined existing", () => {
      const merged = mergeSongPages<{ id: number }>(undefined, {
        songs: [{ id: 1 }],
        totalCount: 1,
        hasNextPage: false,
      });
      expect(merged.songs).toEqual([{ id: 1 }]);
      expect(merged.totalCount).toBe(1);
    });

    it("handles mergeSongPages with large datasets", () => {
      const existing = {
        songs: Array.from({ length: 100 }, (_, i) => ({ id: i })),
        totalCount: 200,
        hasNextPage: true,
      };
      const incoming = {
        songs: Array.from({ length: 100 }, (_, i) => ({ id: i + 100 })),
        totalCount: 200,
        hasNextPage: false,
      };
      const merged = mergeSongPages(existing, incoming);
      expect(merged.songs).toHaveLength(200);
      expect(merged.songs[0].id).toBe(0);
      expect(merged.songs[199].id).toBe(199);
    });

    it("handles different protocols in production", () => {
      const env = baseEnv();
      env.DEV = false;
      env.PROD = true;
      env.VITE_GRAPHQL_PORT = "3001";
      env.VITE_GRAPHQL_PATH = "/graphql";

      expect(computeGraphQLUri(env, { protocol: "http:", hostname: "localhost" })).toBe(
        "http://localhost:3001/graphql",
      );
      expect(computeGraphQLUri(env, { protocol: "https:", hostname: "api.example.com" })).toBe(
        "https://api.example.com:3001/graphql",
      );
    });

    it("handles port without path in production", () => {
      const env = baseEnv();
      env.DEV = false;
      env.PROD = true;
      env.VITE_GRAPHQL_PORT = "3001";
      env.VITE_GRAPHQL_PATH = undefined;

      expect(computeGraphQLUri(env, { protocol: "https:", hostname: "example.com" })).toBe(
        "https://example.com:3001/graphql",
      );
    });

    it("handles empty port in production", () => {
      const env = baseEnv();
      env.DEV = false;
      env.PROD = true;
      env.VITE_GRAPHQL_PORT = "";
      env.VITE_GRAPHQL_PATH = "/graphql";

      expect(computeGraphQLUri(env, { protocol: "https:", hostname: "example.com" })).toBe(
        "https://example.com:3001/graphql",
      );
    });
  });
});
