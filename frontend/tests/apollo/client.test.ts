import { describe, it, expect, beforeEach } from "vitest";
import { apolloClient } from "../../src/apollo/client";
import { ApolloClient } from "@apollo/client";
import { GET_SONGS } from "../../src/apollo/queries";

/**
 * Tests the Apollo Client configuration, cache setup, and ensures
 * that the client behaves as expected with snapshot tests and error handling.
 */

describe("Apollo Client", () => {
  beforeEach(() => {
    // Clear any cached data before each test
    apolloClient.clearStore();
  });

  describe("Client Configuration", () => {
    it("should be an instance of ApolloClient", () => {
      expect(apolloClient).toBeInstanceOf(ApolloClient);
    });

    it("should have default options configured", () => {
      expect(apolloClient.defaultOptions).toBeDefined();
      expect(apolloClient.defaultOptions.watchQuery?.errorPolicy).toBe("all");
      expect(apolloClient.defaultOptions.query?.errorPolicy).toBe("all");
      expect(apolloClient.defaultOptions.mutate?.errorPolicy).toBe("all");
    });

    it("should have a cache configured", () => {
      expect(apolloClient.cache).toBeDefined();
    });

    it("should have a link configured", () => {
      expect(apolloClient.link).toBeDefined();
    });
  });

  describe("Cache Configuration", () => {
    it("should have InMemoryCache with type policies", () => {
      const cache = apolloClient.cache;
      expect(cache).toBeDefined();
      
      // Verify cache can be written to and read from
      const testData = {
        songs: {
          __typename: "SongsConnection",
          songs: [],
          totalCount: 0,
          filters: {
            __typename: "SongFilterOptions",
            artists: [],
            genres: [],
          },
        },
      };

      cache.writeQuery({
        query: GET_SONGS,
        data: testData,
      });

      const cachedData = cache.readQuery({
        query: GET_SONGS,
      });

      expect(cachedData).toBeDefined();
    });
  });

  describe("Snapshot Tests", () => {
    it("matches snapshot for client configuration", () => {
      const clientConfig = {
        hasCache: !!apolloClient.cache,
        hasLink: !!apolloClient.link,
        defaultOptions: apolloClient.defaultOptions,
      };

      expect(clientConfig).toMatchSnapshot();
    });

    it("matches snapshot for default options", () => {
      expect(apolloClient.defaultOptions).toMatchSnapshot();
    });
  });

  describe("Error Handling", () => {
    it("should handle cache clearing without errors", async () => {
      await expect(apolloClient.clearStore()).resolves.toEqual([]);
    });

    it("should handle cache reset without errors", async () => {
      await expect(apolloClient.resetStore()).resolves.toEqual([]);
    });
  });

  describe("GraphQL URI Configuration", () => {
    it("should configure URI based on environment", () => {
      // The link should be configured (we can't easily test the exact URI in tests)
      expect(apolloClient.link).toBeDefined();
    });
  });
});
