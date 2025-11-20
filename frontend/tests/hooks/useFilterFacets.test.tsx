import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useFilterFacets } from "@/hooks/useFilterFacets";
import type { FilterOption } from "@/types/SongFilters";

const mockQuery = vi.fn();
const mockClient = {
  query: mockQuery,
};

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useApolloClient: () => mockClient,
  };
});

/**
 * Comprehensive test suite for useFilterFacets covering:
 * - Happy paths: normal facet fetching, various parameter combinations
 * - Error paths: query failures, invalid data
 * - Edge cases: empty results, parameter changes, fetch policy variations
 */
describe("useFilterFacets", () => {
  beforeEach(() => {
    mockQuery.mockReset();
    vi.clearAllMocks();
  });

  describe("Happy paths", () => {
    it("fetches and returns artists facets", async () => {
      const mockFacets: FilterOption[] = [
        { value: "Artist 1", count: 10 },
        { value: "Artist 2", count: 5 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: mockFacets,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(mockFacets);
      });

      expect(mockQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          query: expect.anything(),
          variables: expect.objectContaining({
            type: "artists",
          }),
          fetchPolicy: "cache-first",
        }),
      );
    });

    it("fetches and returns genres facets", async () => {
      const mockFacets: FilterOption[] = [
        { value: "Pop", count: 20 },
        { value: "Rock", count: 15 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: mockFacets,
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "genres" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(mockFacets);
      });

      expect(mockQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            type: "genres",
          }),
        }),
      );
    });

    it("passes search parameter to query", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({ type: "artists", search: "test query" }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              search: "test query",
            }),
          }),
        );
      });
    });

    it("passes artistNameSearch parameter to query", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({ type: "artists", artistNameSearch: "Adele" }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              artistNameSearch: "Adele",
            }),
            fetchPolicy: "network-only",
          }),
        );
      });
    });

    it("passes selectedArtists parameter to query", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({
          type: "genres",
          selectedArtists: ["Artist 1", "Artist 2"],
        }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "genres",
              artists: ["Artist 1", "Artist 2"],
            }),
          }),
        );
      });
    });

    it("passes selectedGenres parameter to query", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({
          type: "artists",
          selectedGenres: ["Pop", "Rock"],
        }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              genres: ["Pop", "Rock"],
            }),
          }),
        );
      });
    });

    it("passes year parameter to query", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() => useFilterFacets({ type: "artists", year: 2023 }));

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              year: 2023,
            }),
          }),
        );
      });
    });

    it("passes limit parameter to query", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() => useFilterFacets({ type: "artists", limit: 50 }));

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              limit: 50,
            }),
          }),
        );
      });
    });

    it("handles all parameters together", async () => {
      const mockFacets: FilterOption[] = [{ value: "Artist 1", count: 5 }];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: mockFacets,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({
          type: "artists",
          search: "test",
          artistNameSearch: "Adele",
          selectedArtists: ["Artist 1"],
          selectedGenres: ["Pop"],
          year: 2023,
          limit: 100,
        }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              search: "test",
              artistNameSearch: "Adele",
              artists: ["Artist 1"],
              genres: ["Pop"],
              year: 2023,
              limit: 100,
            }),
            fetchPolicy: "network-only",
          }),
        );
      });

      await waitFor(() => {
        expect(result.current).toEqual(mockFacets);
      });
    });

    it("uses cache-first fetchPolicy when artistNameSearch is not provided", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() => useFilterFacets({ type: "artists", search: "test" }));

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            fetchPolicy: "cache-first",
          }),
        );
      });
    });

    it("uses network-only fetchPolicy when artistNameSearch is provided", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({ type: "artists", artistNameSearch: "Adele" }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            fetchPolicy: "network-only",
          }),
        );
      });
    });
  });

  describe("Error paths", () => {
    it("handles query errors gracefully", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const error = new Error("Query failed");

      mockQuery.mockRejectedValue(error);

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });

      expect(consoleErrorSpy).toHaveBeenCalledWith("Error fetching facets:", error);
      consoleErrorSpy.mockRestore();
    });

    it("handles missing data property", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      mockQuery.mockResolvedValue({});

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });

      consoleErrorSpy.mockRestore();
    });

    it("handles missing songFacets property", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      mockQuery.mockResolvedValue({
        data: {},
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });

      consoleErrorSpy.mockRestore();
    });

    it("handles non-array facet data", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: "not an array",
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });
    });

    it("handles null facet data", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: null,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });
    });
  });

  describe("Edge cases", () => {
    it("handles empty facets array", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });
    });

    it("handles empty selectedArtists array", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({ type: "artists", selectedArtists: [] }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              artists: undefined,
            }),
          }),
        );
      });
    });

    it("handles empty selectedGenres array", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({ type: "artists", selectedGenres: [] }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              genres: undefined,
            }),
          }),
        );
      });
    });

    it("handles undefined parameters", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({
          type: "artists",
          search: undefined,
          artistNameSearch: undefined,
          selectedArtists: undefined,
          selectedGenres: undefined,
          year: undefined,
          limit: undefined,
        }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              type: "artists",
              search: undefined,
              artistNameSearch: undefined,
              artists: undefined,
              genres: undefined,
              year: undefined,
              limit: undefined,
            }),
          }),
        );
      });
    });

    it("refetches when type changes", async () => {
      const mockArtists: FilterOption[] = [{ value: "Artist 1", count: 10 }];
      const mockGenres: FilterOption[] = [{ value: "Pop", count: 5 }];

      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: mockArtists,
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: mockGenres,
            },
          },
        });

      const { result, rerender } = renderHook(
        ({ type }) => useFilterFacets({ type }),
        { initialProps: { type: "artists" as const } },
      );

      await waitFor(() => {
        expect(result.current).toEqual(mockArtists);
      });

      rerender({ type: "genres" });

      await waitFor(() => {
        expect(result.current).toEqual(mockGenres);
      });

      expect(mockQuery).toHaveBeenCalledTimes(2);
    });

    it("refetches when search changes", async () => {
      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        });

      const { rerender } = renderHook(
        ({ search }) => useFilterFacets({ type: "artists", search }),
        { initialProps: { search: "test1" } },
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
      });

      rerender({ search: "test2" });

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(2);
      });
    });

    it("refetches when artistNameSearch changes", async () => {
      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        });

      const { rerender } = renderHook(
        ({ artistNameSearch }) =>
          useFilterFacets({ type: "artists", artistNameSearch }),
        { initialProps: { artistNameSearch: "Adele" } },
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
      });

      rerender({ artistNameSearch: "Lana" });

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(2);
      });
    });

    it("refetches when selectedArtists changes", async () => {
      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        });

      const { rerender } = renderHook(
        ({ selectedArtists }) =>
          useFilterFacets({ type: "genres", selectedArtists }),
        { initialProps: { selectedArtists: ["Artist 1"] } },
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
      });

      rerender({ selectedArtists: ["Artist 2"] });

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(2);
      });
    });

    it("refetches when selectedGenres changes", async () => {
      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        });

      const { rerender } = renderHook(
        ({ selectedGenres }) =>
          useFilterFacets({ type: "artists", selectedGenres }),
        { initialProps: { selectedGenres: ["Pop"] } },
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
      });

      rerender({ selectedGenres: ["Rock"] });

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(2);
      });
    });

    it("refetches when year changes", async () => {
      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        });

      const { rerender } = renderHook(
        ({ year }) => useFilterFacets({ type: "artists", year }),
        { initialProps: { year: 2022 } },
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
      });

      rerender({ year: 2023 });

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(2);
      });
    });

    it("refetches when limit changes", async () => {
      mockQuery
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            songFacets: {
              artists: [],
              genres: [],
            },
          },
        });

      const { rerender } = renderHook(
        ({ limit }) => useFilterFacets({ type: "artists", limit }),
        { initialProps: { limit: 10 } },
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
      });

      rerender({ limit: 20 });

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(2);
      });
    });

    it("handles large facet arrays", async () => {
      const largeFacets: FilterOption[] = Array.from({ length: 1000 }, (_, i) => ({
        value: `Artist ${i}`,
        count: i,
      }));

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: largeFacets,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toHaveLength(1000);
        expect(result.current[0].value).toBe("Artist 0");
        expect(result.current[999].value).toBe("Artist 999");
      });
    });

    it("handles facets with zero count", async () => {
      const facetsWithZero: FilterOption[] = [
        { value: "Artist 1", count: 0 },
        { value: "Artist 2", count: 10 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: facetsWithZero,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(facetsWithZero);
      });
    });

    it("handles facets with special characters in values", async () => {
      const specialFacets: FilterOption[] = [
        { value: "Artist & Co.", count: 5 },
        { value: "Band < > \" '", count: 3 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: specialFacets,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(specialFacets);
      });
    });

    it("handles unicode characters in facet values", async () => {
      const unicodeFacets: FilterOption[] = [
        { value: "アーティスト", count: 5 },
        { value: "中文", count: 3 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: unicodeFacets,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(unicodeFacets);
      });
    });

    it("handles very long search queries", async () => {
      const longQuery = "a".repeat(1000);
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() =>
        useFilterFacets({ type: "artists", search: longQuery }),
      );

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              search: longQuery,
            }),
          }),
        );
      });
    });

    it("handles negative year values", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() => useFilterFacets({ type: "artists", year: -1 }));

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              year: -1,
            }),
          }),
        );
      });
    });

    it("handles zero limit", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() => useFilterFacets({ type: "artists", limit: 0 }));

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              limit: 0,
            }),
          }),
        );
      });
    });

    it("handles very large limit values", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      renderHook(() => useFilterFacets({ type: "artists", limit: 1000000 }));

      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: expect.objectContaining({
              limit: 1000000,
            }),
          }),
        );
      });
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot with artists facets", async () => {
      const mockFacets: FilterOption[] = [
        { value: "Artist 1", count: 10 },
        { value: "Artist 2", count: 5 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: mockFacets,
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(mockFacets);
      });

      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot with genres facets", async () => {
      const mockFacets: FilterOption[] = [
        { value: "Pop", count: 20 },
        { value: "Rock", count: 15 },
      ];

      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: mockFacets,
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "genres" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual(mockFacets);
      });

      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot with empty facets", async () => {
      mockQuery.mockResolvedValue({
        data: {
          songFacets: {
            artists: [],
            genres: [],
          },
        },
      });

      const { result } = renderHook(() =>
        useFilterFacets({ type: "artists" }),
      );

      await waitFor(() => {
        expect(result.current).toEqual([]);
      });

      expect(result.current).toMatchSnapshot();
    });
  });
});

