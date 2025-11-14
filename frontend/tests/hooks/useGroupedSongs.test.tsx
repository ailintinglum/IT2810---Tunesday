import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGroupedSongs } from "../../src/hooks/useGroupedSongs";
import type { Song } from "../../src/types/Song";

const mockUseQuery = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
  };
});

/**
 * Ensures the grouping hook shapes Apollo data correctly and forwards variables as expected.
 */
describe("useGroupedSongs", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
  });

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
});
