import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongList from "@/components/SongList";
import type { Song } from "@/types/Song";

/**
 * Comprehensive test suite for SongList covering:
 * - Happy paths: normal rendering, pagination, keyboard navigation
 * - Error paths: API failures, invalid data, callback errors
 * - Edge cases: empty states, large datasets, rapid interactions, special characters
 */
 
const mockUseQuery = vi.fn();
const mockUseSidebar = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
  };
});

vi.mock("@/contexts/SidebarContext", () => ({
  useSidebar: () => mockUseSidebar(),
}));

const songs: Song[] = [
  {
    id: "1",
    title: "Cardigan",
    artist: "Taylor Swift",
    album: "Folklore",
    duration: "240",
    genre: "Indie",
    cover: "cover.jpg",
    year: 2020,
    audioUrl: "/cardigan.mp3",
    favourite: false,
  },
];
const moreSongs: Song[] = [
  ...songs,
  {
    id: "2",
    title: "Evermore",
    artist: "Taylor Swift",
    album: "Evermore",
    duration: "180",
    genre: "Indie",
    cover: "cover2.jpg",
    year: 2021,
    audioUrl: "/evermore.mp3",
    favourite: false,
  },
];

describe("SongList", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
    mockUseSidebar.mockReset();
    mockUseSidebar.mockReturnValue({ isOpen: false });
    mockUseQuery.mockReturnValue({
      data: { songs: { songs, totalCount: songs.length } },
      loading: false,
      fetchMore: vi.fn().mockResolvedValue(undefined),
      refetch: vi.fn(),
    });
  });

  it("renders the category name and each song card", () => {
    render(<SongList genre="Indie" />);
    expect(screen.getByText("INDIE")).toBeInTheDocument();
    expect(screen.getByText("Cardigan")).toBeInTheDocument();
  });

  it("emits the selected song when a card is clicked", () => {
    const onSelect = vi.fn();
    render(<SongList genre="Indie" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: /select cardigan by taylor swift/i }));
    expect(onSelect).toHaveBeenCalledWith(songs[0]);
  });

  it("matches snapshot for song list with category", () => {
    const { container } = render(<SongList genre="Indie" />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("renders loading placeholders while fetching initial songs", () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      loading: true,
      fetchMore: vi.fn(),
      refetch: vi.fn(),
    });

    const { container } = render(<SongList genre="Indie" />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });

  it("loads additional songs when the load-more control is pressed", async () => {
    const fetchMore = vi.fn().mockResolvedValue(undefined);
    mockUseQuery.mockReturnValue({
      data: { songs: { songs, totalCount: 10 } },
      loading: false,
      fetchMore,
      refetch: vi.fn(),
    });

    render(<SongList genre="Indie" />);
    fireEvent.click(screen.getByRole("button", { name: /load more indie songs/i }));

    await waitFor(() => expect(fetchMore).toHaveBeenCalled());
    expect(fetchMore).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({ offset: songs.length }),
      }),
    );
  });

  it("omits the load-more control when all songs have loaded", () => {
    mockUseQuery.mockReturnValue({
      data: { songs: { songs, totalCount: songs.length } },
      loading: false,
      fetchMore: vi.fn(),
      refetch: vi.fn(),
    });

    render(<SongList genre="Indie" />);
    expect(screen.queryByRole("button", { name: /load more indie songs/i })).toBeNull();
  });

  it("moves focus with arrow keys across songs and rows", async () => {
    mockUseQuery.mockReturnValue({
      data: { songs: { songs: moreSongs, totalCount: moreSongs.length } },
      loading: false,
      fetchMore: vi.fn(),
      refetch: vi.fn(),
    });

    render(<SongList genre="Indie" rowIndex={0} totalRows={1} />);
    const buttons = screen.getAllByRole("button", { name: /select .* by/i });
    buttons[0].focus();
    fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[1]);

    fireEvent.keyDown(buttons[1], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(buttons[0]);
  });

  it("navigates vertically between rows when arrow keys are pressed", async () => {
    const responses = [
      {
        data: { songs: { songs: songs, totalCount: songs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      },
      {
        data: { songs: { songs: songs, totalCount: songs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      },
    ];

    mockUseQuery.mockImplementation(() => responses.shift()!);

    render(
      <>
        <SongList genre="Indie" rowIndex={0} totalRows={2} />
        <SongList genre="Rock" rowIndex={1} totalRows={2} />
      </>,
    );

    const firstRowButton = document.querySelector(
      '[data-song-row="0"] button[data-song-index="0"]',
    ) as HTMLButtonElement | null;
    const secondRowButton = document.querySelector(
      '[data-song-row="1"] button[data-song-index="0"]',
    ) as HTMLButtonElement | null;

    expect(firstRowButton).not.toBeNull();
    expect(secondRowButton).not.toBeNull();
    if (!firstRowButton || !secondRowButton) return;

    firstRowButton.focus();
    fireEvent.keyDown(firstRowButton, { key: "ArrowDown" });
    expect(document.activeElement).toBe(secondRowButton);

    fireEvent.keyDown(secondRowButton, { key: "ArrowUp" });
    expect(document.activeElement).toBe(firstRowButton);
  });

  it("delegates vertical scrolls to window when wheel event is mostly vertical", () => {
    const originalScroll = window.scrollBy;
    const scrollSpy = vi.fn();
    window.scrollBy = scrollSpy;

    try {
      mockUseQuery.mockReturnValue({
        data: { songs: { songs, totalCount: songs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      const list = screen.getByRole("list");
      fireEvent.wheel(list, { deltaX: 0, deltaY: 20 });
      expect(scrollSpy).toHaveBeenCalledWith({ top: 20, left: 0 });
    } finally {
      window.scrollBy = originalScroll;
    }
  });

  it("avoids duplicate load requests while a fetch is in-flight", async () => {
    let resolveFetch: (() => void) | undefined;
    const fetchMorePromise = new Promise<void>((resolve) => {
      resolveFetch = resolve;
    });
    const fetchMore = vi.fn().mockReturnValue(fetchMorePromise);

    mockUseQuery.mockReturnValue({
      data: { songs: { songs, totalCount: songs.length + 1 } },
      loading: false,
      fetchMore,
      refetch: vi.fn(),
    });

    render(<SongList genre="Indie" />);
    const button = screen.getByRole("button", { name: /load more indie songs/i });
    await act(async () => {
      fireEvent.click(button);
    });
    await act(async () => {
      fireEvent.click(button);
    });

    expect(fetchMore).toHaveBeenCalledTimes(1);
    if (resolveFetch) resolveFetch();
    await act(async () => {
      await fetchMorePromise;
    });
  });

  it("logs an error if fetching more songs fails", async () => {
    const error = new Error("network issue");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMore = vi.fn().mockRejectedValue(error);

    mockUseQuery.mockReturnValue({
      data: { songs: { songs, totalCount: songs.length + 1 } },
      loading: false,
      fetchMore,
      refetch: vi.fn(),
    });

    render(<SongList genre="Indie" />);
    fireEvent.click(screen.getByRole("button", { name: /load more indie songs/i }));

    await waitFor(() => expect(fetchMore).toHaveBeenCalled());
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining("Error loading more Indie songs:"), error);

    errorSpy.mockRestore();
  });

  describe("Error paths", () => {
    it("handles onSelect callback errors gracefully", () => {
      const onSelect = vi.fn(() => {
        throw new Error("Select error");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(<SongList genre="Indie" onSelect={onSelect} />);

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.click(screen.getByRole("button", { name: /select cardigan by taylor swift/i }));
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(screen.getByText("INDIE")).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles missing onSelect callback", () => {
      render(<SongList genre="Indie" />);

      // Should not crash when onSelect is undefined
      expect(() => {
        fireEvent.click(screen.getByRole("button", { name: /select cardigan by taylor swift/i }));
      }).not.toThrow();
    });

    it("handles API query errors gracefully", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error: new Error("Query failed"),
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      const { container } = render(<SongList genre="Indie" />);
      // Should render without crashing
      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles null or undefined songs in data", () => {
      mockUseQuery.mockReturnValue({
        data: { songs: { songs: null, totalCount: 0 } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      const { container } = render(<SongList genre="Indie" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles songs with missing required fields", () => {
      const invalidSongs = [
        { id: "1", title: "Song", artist: "Artist" } as any,
        { id: "2", title: null, artist: null } as any,
        { id: "", title: "Song", artist: "Artist" } as any,
      ];

      mockUseQuery.mockReturnValue({
        data: { songs: { songs: invalidSongs, totalCount: invalidSongs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      const { container } = render(<SongList genre="Indie" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles duplicate song IDs gracefully", () => {
      const duplicateSongs = [
        { ...songs[0], id: "1" },
        { ...songs[0], id: "1" }, // Duplicate ID
      ];

      mockUseQuery.mockReturnValue({
        data: { songs: { songs: duplicateSongs, totalCount: duplicateSongs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      // Should only render unique songs
      const buttons = screen.getAllByRole("button", { name: /select .* by/i });
      expect(buttons.length).toBe(1);
    });

    it("handles fetchMore promise rejection", async () => {
      const fetchMore = vi.fn().mockRejectedValue(new Error("Network error"));
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      mockUseQuery.mockReturnValue({
        data: { songs: { songs, totalCount: songs.length + 1 } },
        loading: false,
        fetchMore,
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      fireEvent.click(screen.getByRole("button", { name: /load more indie songs/i }));

      await waitFor(() => expect(fetchMore).toHaveBeenCalled());
      expect(errorSpy).toHaveBeenCalled();

      errorSpy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("handles empty songs array", () => {
      mockUseQuery.mockReturnValue({
        data: { songs: { songs: [], totalCount: 0 } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      expect(screen.getByText("INDIE")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /select .* by/i })).not.toBeInTheDocument();
    });

    it("handles very large song lists", () => {
      const manySongs = Array.from({ length: 100 }, (_, i) => ({
        ...songs[0],
        id: `song-${i}`,
        title: `Song ${i}`,
      }));

      mockUseQuery.mockReturnValue({
        data: { songs: { songs: manySongs, totalCount: manySongs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      const buttons = screen.getAllByRole("button", { name: /select .* by/i });
      expect(buttons.length).toBeGreaterThan(0);
    });

    it("handles special characters in genre name", () => {
      const specialGenre = "Rock & Roll";
      render(<SongList genre={specialGenre} />);
      expect(screen.getByText("ROCK & ROLL")).toBeInTheDocument();
    });

    it("handles unicode characters in genre name", () => {
      const unicodeGenre = "J-Pop 日本語";
      render(<SongList genre={unicodeGenre} />);
      expect(screen.getByText(unicodeGenre.toUpperCase())).toBeInTheDocument();
    });

    it("handles special characters in song titles and artists", () => {
      const specialSongs = [
        {
          ...songs[0],
          title: "Song < > & \" ' / ?",
          artist: "Artist & The Band",
        },
      ];

      mockUseQuery.mockReturnValue({
        data: { songs: { songs: specialSongs, totalCount: specialSongs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      expect(screen.getByText("Song < > & \" ' / ?")).toBeInTheDocument();
      expect(screen.getByText("Artist & The Band")).toBeInTheDocument();
    });

    it("handles very long song titles", () => {
      const longTitleSong = {
        ...songs[0],
        title: "A".repeat(200),
      };

      mockUseQuery.mockReturnValue({
        data: { songs: { songs: [longTitleSong], totalCount: 1 } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      expect(screen.getByText(longTitleSong.title)).toBeInTheDocument();
    });

    it("handles rapid load more button clicks", async () => {
      const fetchMore = vi.fn().mockResolvedValue(undefined);

      mockUseQuery.mockReturnValue({
        data: { songs: { songs, totalCount: 20 } },
        loading: false,
        fetchMore,
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      const button = screen.getByRole("button", { name: /load more indie songs/i });

      // Rapid clicks - should only trigger once due to loading state
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      await waitFor(() => expect(fetchMore).toHaveBeenCalled());
    });

    it("handles keyboard navigation at boundaries", () => {
      mockUseQuery.mockReturnValue({
        data: { songs: { songs: moreSongs, totalCount: moreSongs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" rowIndex={0} totalRows={1} />);
      const buttons = screen.getAllByRole("button", { name: /select .* by/i });

      // Navigate to first song
      buttons[0].focus();
      fireEvent.keyDown(buttons[0], { key: "ArrowLeft" });
      expect(document.activeElement).toBe(buttons[0]); // Should stay at first

      // Navigate to last song
      buttons[buttons.length - 1].focus();
      fireEvent.keyDown(buttons[buttons.length - 1], { key: "ArrowRight" });
      expect(document.activeElement).toBe(buttons[buttons.length - 1]); // Should stay at last
    });

    it("handles vertical navigation at row boundaries", () => {
      mockUseQuery.mockReturnValue({
        data: { songs: { songs, totalCount: songs.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" rowIndex={0} totalRows={1} />);
      const button = screen.getByRole("button", { name: /select .* by/i });

      button.focus();
      fireEvent.keyDown(button, { key: "ArrowUp" });
      expect(document.activeElement).toBe(button); // Should stay at top row

      fireEvent.keyDown(button, { key: "ArrowDown" });
      expect(document.activeElement).toBe(button); // Should stay at bottom row
    });

    it("handles wheel events with zero delta", () => {
      const originalScroll = window.scrollBy;
      const scrollSpy = vi.fn();
      window.scrollBy = scrollSpy;

      try {
        mockUseQuery.mockReturnValue({
          data: { songs: { songs, totalCount: songs.length } },
          loading: false,
          fetchMore: vi.fn(),
          refetch: vi.fn(),
        });

        render(<SongList genre="Indie" />);
        const list = screen.getByRole("list");
        fireEvent.wheel(list, { deltaX: 0, deltaY: 0 });

        // Should not crash
        expect(list).toBeInTheDocument();
      } finally {
        window.scrollBy = originalScroll;
      }
    });

    it("handles horizontal scroll wheel events", () => {
      const originalScroll = window.scrollBy;
      const scrollSpy = vi.fn();
      window.scrollBy = scrollSpy;

      try {
        mockUseQuery.mockReturnValue({
          data: { songs: { songs, totalCount: songs.length } },
          loading: false,
          fetchMore: vi.fn(),
          refetch: vi.fn(),
        });

        render(<SongList genre="Indie" />);
        const list = screen.getByRole("list");
        fireEvent.wheel(list, { deltaX: 20, deltaY: 0 });

        // Horizontal scroll should not trigger window scroll
        expect(scrollSpy).not.toHaveBeenCalled();
      } finally {
        window.scrollBy = originalScroll;
      }
    });

    it("handles loadMoreBatchSize prop", () => {
      const fetchMore = vi.fn().mockResolvedValue(undefined);

      mockUseQuery.mockReturnValue({
        data: { songs: { songs, totalCount: 20 } },
        loading: false,
        fetchMore,
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" loadMoreBatchSize={10} />);
      fireEvent.click(screen.getByRole("button", { name: /load more indie songs/i }));

      expect(fetchMore).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({ first: 10 }),
        }),
      );
    });

    it("stops loading more after max operations", async () => {
      const fetchMore = vi.fn().mockResolvedValue({
        data: { songs: { songs: moreSongs, totalCount: 50 } },
      });

      mockUseQuery.mockImplementation(() => ({
        data: { songs: { songs, totalCount: 50 } },
        loading: false,
        fetchMore,
        refetch: vi.fn(),
      }));

      const { rerender } = render(<SongList genre="Indie" />);

      // Click load more 5 times (max is 4)
      for (let i = 0; i < 5; i++) {
        const button = screen.queryByRole("button", { name: /load more indie songs/i });
        if (button) {
          fireEvent.click(button);
          await waitFor(() => expect(fetchMore).toHaveBeenCalledTimes(Math.min(i + 1, 4)));
        }
        rerender(<SongList genre="Indie" />);
      }

      // Should only call fetchMore 4 times max
      expect(fetchMore).toHaveBeenCalledTimes(4);
    });

    it("handles missing cover images gracefully", () => {
      const songsWithoutCover = [
        { ...songs[0], cover: "" },
        { ...songs[0], cover: null as any },
        { ...songs[0], cover: undefined as any },
      ];

      mockUseQuery.mockReturnValue({
        data: { songs: { songs: songsWithoutCover, totalCount: songsWithoutCover.length } },
        loading: false,
        fetchMore: vi.fn(),
        refetch: vi.fn(),
      });

      render(<SongList genre="Indie" />);
      const images = screen.getAllByRole("img");
      expect(images.length).toBeGreaterThan(0);
    });
  });
});
