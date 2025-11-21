import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGroupedSongs } from "@/hooks/useGroupedSongs";
import type { Song } from "@/types/Song";

const mockUseQuery = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
  };
});

/**
 * Comprehensive test suite for useGroupedSongs covering:
 * - Happy paths: normal grouping operations, data transformation
 * - Error paths: query failures, missing data
 * - Edge cases: empty results, multiple genres, special characters
 */
describe("useGroupedSongs", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
  });

  describe("Happy paths", () => {
    it("groups songs by genre and exposes totals/filters", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Indie",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
        {
          id: "2",
          title: "Song B",
          artist: "Artist 2",
          album: "Album 2",
          duration: "210",
          genre: "Pop",
          cover: "",
          year: 2021,
          audioUrl: "/b.mp3",
          favourite: true,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 2,
            filters: {
              artists: [{ value: "Artist 1", count: 1 }],
              genres: [{ value: "Indie", count: 1 }],
            },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs({ first: 10, offset: 5 }));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({ first: 10, offset: 5 }),
      });

      expect(result.current.groupedSongs.Indie).toHaveLength(1);
      expect(result.current.groupedSongs.Pop[0].id).toBe("2");
      expect(result.current.totalCount).toBe(2);
      expect(result.current.filters.artists[0].value).toBe("Artist 1");
    });

    it("passes variables correctly to useQuery", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Indie",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 1,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      renderHook(() =>
        useGroupedSongs({
          first: 10,
          offset: 5,
          filter: { genre: "Indie" },
          sortMode: "ALPHABETICAL",
        }),
      );

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          first: 10,
          offset: 5,
          filter: { genre: "Indie" },
          sortMode: "ALPHABETICAL",
        }),
      });
    });

    it("provides all required properties", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Indie",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 1,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current).toHaveProperty("songs");
      expect(result.current).toHaveProperty("groupedSongs");
      expect(result.current).toHaveProperty("totalCount");
      expect(result.current).toHaveProperty("filters");
      expect(result.current).toHaveProperty("loading");
      expect(result.current).toHaveProperty("error");
      expect(result.current).toHaveProperty("refetch");
    });

    it("handles multiple songs with same genre", () => {
      const multipleGenreSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Pop",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
        {
          id: "2",
          title: "Song B",
          artist: "Artist 2",
          album: "Album 2",
          duration: "210",
          genre: "Pop",
          cover: "",
          year: 2021,
          audioUrl: "/b.mp3",
          favourite: true,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: multipleGenreSongs,
            totalCount: 2,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.groupedSongs.Pop).toHaveLength(2);
      expect(result.current.songs).toHaveLength(2);
    });
  });

  describe("Error paths", () => {
    it("falls back to empty collections when query has no data", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: true,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());
      expect(result.current.groupedSongs).toEqual({});
      expect(result.current.songs).toEqual([]);
      expect(result.current.filters).toEqual({ artists: [], genres: [] });
      expect(result.current.loading).toBe(true);
    });

    it("handles query errors gracefully", () => {
      const error = new Error("Query failed");
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.error).toEqual(error);
      expect(result.current.groupedSongs).toEqual({});
      expect(result.current.songs).toEqual([]);
    });

    it("handles null data gracefully", () => {
      mockUseQuery.mockReturnValue({
        data: null,
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.groupedSongs).toEqual({});
      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
    });

    it("handles missing songs property in data", () => {
      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            totalCount: 0,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.songs).toEqual([]);
      expect(result.current.groupedSongs).toEqual({});
    });
  });

  describe("Edge cases", () => {
    it("handles empty songs array", () => {
      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: [],
            totalCount: 0,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.groupedSongs).toEqual({});
      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
    });

    it("handles songs with empty genre strings", () => {
      const emptyGenreSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: emptyGenreSongs,
            totalCount: 1,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.groupedSongs[""]).toHaveLength(1);
    });

    it("handles songs with special characters in genre", () => {
      const specialGenreSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Rock & Roll",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: specialGenreSongs,
            totalCount: 1,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(result.current.groupedSongs["Rock & Roll"]).toHaveLength(1);
    });

    it("handles default parameters when none provided", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Indie",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 1,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      renderHook(() => useGroupedSongs());

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          first: 100,
          offset: 0,
        }),
      });
    });

    it("handles refetch function correctly", () => {
      const mockRefetch = vi.fn();
      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: [],
            totalCount: 0,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: mockRefetch,
      });

      const { result } = renderHook(() => useGroupedSongs());

      expect(typeof result.current.refetch).toBe("function");
      result.current.refetch();
      expect(mockRefetch).toHaveBeenCalled();
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot of grouped songs state", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "Song A",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Indie",
          cover: "",
          year: 2020,
          audioUrl: "/a.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 1,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());
      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot with empty state", () => {
      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: [],
            totalCount: 0,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useGroupedSongs());
      expect(result.current).toMatchSnapshot();
    });
  });
});
