import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FavouritesPage from "@/pages/FavouritesPage";
import type { Song } from "@/types/Song";
/**
 * FavouritesPage page test suite ensures expected behaviour remains stable.
 */

const mockUseQuery = vi.fn();
const mockUseMutation = vi.fn();
const mockNavigate = vi.fn();
const songsTableSpy = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
    useMutation: (...args: Parameters<typeof actual.useMutation>) => mockUseMutation(...args),
  };
});

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/components/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="layout">{children}</div>
  ),
}));

vi.mock("@/components/MainButton", () => ({
  __esModule: true,
  default: ({
    onClick,
    "aria-label": ariaLabel,
  }: {
    onClick?: () => void;
    "aria-label"?: string;
  }) => (
    <button type="button" onClick={onClick} aria-label={ariaLabel}>
      {ariaLabel}
    </button>
  ),
}));

vi.mock("@/components/SelectedSongWindow", () => ({
  __esModule: true,
  default: ({ children }: { children: (select: (song: Song) => void) => React.ReactNode }) => (
    <div data-testid="selected-window">{children(vi.fn())}</div>
  ),
}));

vi.mock("@/components/SongsTableList", () => ({
  __esModule: true,
  default: (props: unknown) => {
    songsTableSpy(props);
    return <div data-testid="songs-table" />;
  },
}));

describe("FavouritesPage", () => {
  const favouriteSongs: Song[] = [
    {
      id: "1",
      title: "Song A",
      artist: "Artist A",
      album: "Album A",
      duration: "200",
      genre: "Pop",
      cover: "",
      year: 2020,
      audioUrl: "",
      favourite: true,
    },
  ];

  beforeEach(() => {
    mockUseQuery.mockReset();
    mockUseMutation.mockReset();
    mockNavigate.mockReset();
    songsTableSpy.mockReset();
    mockUseMutation.mockReturnValue([vi.fn()]);
  });

  it("renders the songs table with fetched favourites", () => {
    mockUseQuery.mockReturnValue({ data: { favouriteSongs }, loading: false, error: undefined });

    render(<FavouritesPage />);

    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        songs: favouriteSongs,
        loading: false,
        error: undefined,
      }),
    );
  });

  it("shows empty-state copy when no favourites exist", () => {
    mockUseQuery.mockReturnValue({
      data: { favouriteSongs: [] },
      loading: false,
      error: undefined,
    });

    render(<FavouritesPage />);

    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        songs: [],
        emptyStateMessage: "You haven't added any favourite songs yet.",
      }),
    );
  });

  it("displays API errors and allows navigating home", () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      loading: false,
      error: { message: "boom" },
    });

    render(<FavouritesPage />);

    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        error: { message: "boom" },
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /go back to homepage/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("matches snapshot with favourites", () => {
    mockUseQuery.mockReturnValue({ data: { favouriteSongs }, loading: false, error: undefined });

    const { container } = render(<FavouritesPage />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("unfavorites a song when the remove handler is triggered", async () => {
    const toggleFavourite = vi.fn().mockResolvedValue({});
    mockUseMutation.mockReturnValue([toggleFavourite]);
    mockUseQuery.mockReturnValue({ data: { favouriteSongs }, loading: false, error: undefined });

    render(<FavouritesPage />);
    const props = songsTableSpy.mock.calls.at(-1)?.[0];
    await props.onRemoveSong?.(favouriteSongs[0]);

    expect(toggleFavourite).toHaveBeenCalledWith({ variables: { id: "1" } });
  });

  it("shows an error banner when unfavouriting fails", async () => {
    const toggleFavourite = vi.fn().mockRejectedValue(new Error("oops"));
    mockUseMutation.mockReturnValue([toggleFavourite]);
    mockUseQuery.mockReturnValue({ data: { favouriteSongs }, loading: false, error: undefined });
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<FavouritesPage />);
    const props = songsTableSpy.mock.calls.at(-1)?.[0];
    await props.onRemoveSong?.(favouriteSongs[0]);

    await waitFor(() =>
      expect(screen.getByText(/failed to unfavorite song/i)).toBeInTheDocument(),
    );
    consoleSpy.mockRestore();
  });
});
