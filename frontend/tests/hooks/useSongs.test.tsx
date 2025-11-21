import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSongs } from "@/hooks/useSongs";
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
 * Comprehensive test suite for useSongs covering:
 * - Happy paths: normal query operations, data transformation
 * - Error paths: query failures, missing data
 * - Edge cases: empty results, various filter combinations
 */
describe("useSongs", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
  });

  describe("Happy paths", () => {
    it("passes variables to useQuery and unwraps data payloads", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 10,
            filters: { artists: [{ value: "Artist", count: 1 }], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() =>
        useSongs({ first: 20, offset: 5, filter: { genre: "Pop" }, sortMode: "ALPHABETICAL" }),
      );

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({ first: 20, offset: 5, filter: { genre: "Pop" } }),
      });

      expect(result.current.songs).toEqual(sampleSongs);
      expect(result.current.totalCount).toBe(10);
      expect(result.current.filters.artists[0].value).toBe("Artist");
    });

    it("provides all required properties", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 10,
            filters: { artists: [{ value: "Artist", count: 1 }], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());

      expect(result.current).toHaveProperty("songs");
      expect(result.current).toHaveProperty("totalCount");
      expect(result.current).toHaveProperty("filters");
      expect(result.current).toHaveProperty("loading");
      expect(result.current).toHaveProperty("error");
      expect(result.current).toHaveProperty("refetch");
    });

    it("handles default parameters when none provided", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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

      renderHook(() => useSongs());

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          first: 20,
          offset: 0,
        }),
      });
    });

    it("handles refetch function correctly", () => {
      const mockRefetch = vi.fn();
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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
        refetch: mockRefetch,
      });

      const { result } = renderHook(() => useSongs());

      expect(typeof result.current.refetch).toBe("function");
      result.current.refetch();
      expect(mockRefetch).toHaveBeenCalled();
    });

    it("handles various filter combinations", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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
        useSongs({
          filter: { artists: ["Artist"], genres: ["Pop"], search: "test" },
        }),
      );

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          filter: { artists: ["Artist"], genres: ["Pop"], search: "test" },
        }),
      });
    });

    it("handles sortMode parameter", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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

      renderHook(() => useSongs({ sortMode: "ALPHABETICAL" }));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          sortMode: "ALPHABETICAL",
        }),
      });
    });
  });

  describe("Error paths", () => {
    it("defaults to empty arrays when no data is present", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: true,
        error: { message: "boom" },
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());
      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
      expect(result.current.filters).toEqual({ artists: [], genres: [] });
      expect(result.current.error).toEqual({ message: "boom" });
    });

    it("handles null data gracefully", () => {
      mockUseQuery.mockReturnValue({
        data: null,
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());

      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
      expect(result.current.filters).toEqual({ artists: [], genres: [] });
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

      const { result } = renderHook(() => useSongs());

      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
    });

    it("handles query errors gracefully", () => {
      const error = new Error("Query failed");
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());

      expect(result.current.error).toEqual(error);
      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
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

      const { result } = renderHook(() => useSongs());

      expect(result.current.songs).toEqual([]);
      expect(result.current.totalCount).toBe(0);
      expect(result.current.filters).toEqual({ artists: [], genres: [] });
    });

    it("handles large pagination values", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 1000,
            filters: { artists: [], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      renderHook(() => useSongs({ first: 1000, offset: 500 }));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          first: 1000,
          offset: 500,
        }),
      });
    });

    it("handles zero pagination values", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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

      renderHook(() => useSongs({ first: 0, offset: 0 }));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          first: 0,
          offset: 0,
        }),
      });
    });

    it("handles loading state", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: true,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());

      expect(result.current.loading).toBe(true);
      expect(result.current.songs).toEqual([]);
    });

    it("handles filters with empty arrays", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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

      const { result } = renderHook(() => useSongs());

      expect(result.current.filters.artists).toEqual([]);
      expect(result.current.filters.genres).toEqual([]);
    });

    it("handles filters with multiple options", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 1,
            filters: {
              artists: [
                { value: "Artist 1", count: 5 },
                { value: "Artist 2", count: 3 },
              ],
              genres: [
                { value: "Pop", count: 8 },
                { value: "Rock", count: 2 },
              ],
            },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());

      expect(result.current.filters.artists).toHaveLength(2);
      expect(result.current.filters.genres).toHaveLength(2);
    });

    it("handles sort parameter", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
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

      renderHook(() => useSongs({ sort: { field: "TITLE", order: "ASC" } }));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
        variables: expect.objectContaining({
          sort: { field: "TITLE", order: "ASC" },
        }),
      });
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot of songs state", () => {
      const sampleSongs: Song[] = [
        {
          id: "1",
          title: "One",
          artist: "Artist",
          album: "Album",
          duration: "180",
          genre: "Pop",
          cover: "",
          year: 2022,
          audioUrl: "/one.mp3",
          favourite: false,
        },
      ];

      mockUseQuery.mockReturnValue({
        data: {
          songs: {
            songs: sampleSongs,
            totalCount: 10,
            filters: { artists: [{ value: "Artist", count: 1 }], genres: [] },
          },
        },
        loading: false,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());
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

      const { result } = renderHook(() => useSongs());
      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot with loading state", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: true,
        error: undefined,
        refetch: vi.fn(),
      });

      const { result } = renderHook(() => useSongs());
      expect(result.current).toMatchSnapshot();
    });
  });
});
