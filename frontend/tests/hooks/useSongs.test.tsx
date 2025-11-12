import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSongs } from "../../src/hooks/useSongs";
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
 * Simple wrapper around Apollo; this suite ensures the hook returns resilient defaults.
 */
describe("useSongs", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
  });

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
      useSongs({ first: 20, offset: 5, filter: { genre: "Pop" }, sortMode: "TITLE_ASC" }),
    );

    expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), {
      variables: expect.objectContaining({ first: 20, offset: 5, filter: { genre: "Pop" } }),
    });

    expect(result.current.songs).toEqual(sampleSongs);
    expect(result.current.totalCount).toBe(10);
    expect(result.current.filters.artists[0].value).toBe("Artist");
  });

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
});
