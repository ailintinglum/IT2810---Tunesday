import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SongList from "../../src/components/SongList";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import type { Song } from "../../src/types/Song";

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
// Mock Apollo useQuery so the component receives songs without network calls.
// Use a partial mock so other exports like `gql` remain available to module evaluation.
vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: () => ({
      data: { songs: { songs: songsConst, totalCount: 1 } },
      loading: false,
      fetchMore: vi.fn(),
      refetch: vi.fn(),
    }),
  };
});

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
});
