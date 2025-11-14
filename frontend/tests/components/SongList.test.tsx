import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongList from "../../src/components/SongList";
import type { Song } from "../../src/types/Song";

/**
 * Tests for the SongList component. Verifies that it renders songs by genre,
 * integrates with Apollo's useQuery hook, supports keyboard navigation and
 * scrolling behaviour, and correctly handles pagination, loading states, and error reporting.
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

vi.mock("../../src/contexts/SidebarContext", () => ({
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
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("Error loading more Indie songs:"),
      error,
    );

    errorSpy.mockRestore();
  });
});
