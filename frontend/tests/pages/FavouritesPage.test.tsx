import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FavouritesPage from "../../src/pages/FavouritesPage";
import type { Song } from "../../src/types/Song";
/**
 * FavouritesPage page test suite ensures expected behaviour remains stable.
 */

const mockUseQuery = vi.fn();
const mockNavigate = vi.fn();
const songsTableSpy = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
  };
});

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../src/components/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="layout">{children}</div>
  ),
}));

vi.mock("../../src/components/MainButton", () => ({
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

vi.mock("../../src/components/SelectedSongWindow", () => ({
  __esModule: true,
  default: ({ children }: { children: (select: (song: Song) => void) => React.ReactNode }) => (
    <div data-testid="selected-window">{children(vi.fn())}</div>
  ),
}));

vi.mock("../../src/components/SongsTableList", () => ({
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
    mockNavigate.mockReset();
    songsTableSpy.mockReset();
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

    expect(screen.getByText(/haven't added any favourite songs/i)).toBeInTheDocument();
  });

  it("displays API errors and allows navigating home", () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      loading: false,
      error: { message: "boom" },
    });

    render(<FavouritesPage />);

    expect(screen.getByText(/boom/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /go back to homepage/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("matches snapshot with favourites", () => {
    mockUseQuery.mockReturnValue({ data: { favouriteSongs }, loading: false, error: undefined });

    const { container } = render(<FavouritesPage />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
