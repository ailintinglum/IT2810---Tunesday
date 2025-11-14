import { describe, expect, it } from "vitest";
import { __testables } from "../../src/apollo/client";

/**
 *
 * These tests test:
 * - Normalisation and resolution of GraphQL paths and ports
 * - Construction of the final GraphQL endpoint URI across environments
 * - Proper logging of GraphQL and network errors
 * - Pagination merging logic for song data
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
  it("normalises paths to ensure a single leading slash and falls back to /graphql", () => {
    expect(normalisePath(undefined)).toBe("/graphql");
    expect(normalisePath("")).toBe("/graphql");
    expect(normalisePath("   ")).toBe("/graphql");
    expect(normalisePath("stats")).toBe("/stats");
    expect(normalisePath("/songs")).toBe("/songs");
  });

  // Tests how the port is chosen in dev vs. production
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

  it("logs GraphQL and network errors via the shared handler", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logLinkErrors({
      graphQLErrors: [{ message: "boom" } as never],
      networkError: new Error("offline"),
    });
    expect(spy).toHaveBeenCalledWith("[GraphQL]", [{ message: "boom" }]);
    expect(spy).toHaveBeenCalledWith("[Network]", expect.any(Error));
    spy.mockRestore();
  });

  it("merges song pages while preserving older entries", () => {
    const merged = mergeSongPages<{ id: number }>(
      { songs: [{ id: 1 }], totalCount: 10, hasNextPage: true },
      { songs: [{ id: 2 }], totalCount: 10, hasNextPage: false },
    );
    expect(merged.songs).toEqual([{ id: 1 }, { id: 2 }]);
    expect(merged.hasNextPage).toBe(false);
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

  it("falls back to a relative URI when there is no window in production", () => {
    const env = baseEnv();
    env.DEV = false;
    env.PROD = true;
    env.VITE_GRAPHQL_PORT = "";
    env.VITE_GRAPHQL_PATH = "/graph";

    expect(computeGraphQLUri(env, null)).toBe(":3001/graph");
  });
});
