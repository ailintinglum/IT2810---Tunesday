import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SearchResultsPage from "../../src/pages/SearchResultsPage";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import type { Song } from "../../src/types/Song";

const mockUseQuery = vi.fn();
const mockUseSearchFilters = vi.fn();
const mockUseSearchParams = vi.fn();
const mockUseNavigate = vi.fn();
const songsTableSpy = vi.fn();
const filtersPanelSpy = vi.fn();

vi.mock("../../src/hooks/useSearchFilters", () => ({
  useSearchFilters: (...args: Parameters<typeof mockUseSearchFilters>) =>
    mockUseSearchFilters(...args),
}));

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
    useSearchParams: () => mockUseSearchParams(),
    useNavigate: () => mockUseNavigate,
  };
});

vi.mock("../../src/components/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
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

vi.mock("../../src/components/SearchField", () => ({
  __esModule: true,
  default: ({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) => (
    <button type="button" onClick={() => onOpenChange?.(true)}>
      open search
    </button>
  ),
}));

vi.mock("../../src/components/SearchFiltersPanel", () => ({
  __esModule: true,
  default: (props: unknown) => {
    filtersPanelSpy(props);
    return <div data-testid="filters-panel" />;
  },
}));

vi.mock("../../src/components/SelectedSongWindow", () => ({
  __esModule: true,
  default: ({ children }: { children: (select: (song: Song) => void) => React.ReactNode }) => (
    <div>{children(vi.fn())}</div>
  ),
}));

vi.mock("../../src/components/SongsTableList", () => ({
  __esModule: true,
  default: (props: unknown) => {
    songsTableSpy(props);
    return <div data-testid="songs-table" />;
  },
}));

describe("SearchResultsPage", () => {
  const sampleSongs: Song[] = [
    {
      id: "1",
      title: "Lofi beat",
      artist: "Producer",
      album: "Beats",
      duration: "200",
      genre: "Lofi",
      cover: "",
      year: 2024,
      audioUrl: "",
      favourite: false,
    },
  ];

  beforeEach(() => {
    mockUseQuery.mockReset();
    mockUseSearchFilters.mockReset();
    songsTableSpy.mockReset();
    filtersPanelSpy.mockReset();
    mockUseSearchParams.mockReturnValue([new URLSearchParams("q=lofi")]);

    mockUseSearchFilters.mockReturnValue({
      selectedArtists: [],
      selectedGenres: [],
      toggleArtist: vi.fn(),
      toggleGenre: vi.fn(),
      clearAll: vi.fn(),
      hasSelection: false,
      filterInput: {},
    });

    mockUseQuery.mockReturnValue({
      data: {
        songs: {
          songs: sampleSongs,
          totalCount: 1,
          filters: { artists: [], genres: [] },
        },
      },
      loading: false,
      error: null,
      fetchMore: vi.fn(),
    });
  });

  // Mock Apollo useQuery so components using it (SongsTable/SongList) don't require a provider here
  vi.mock("@apollo/client", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@apollo/client")>();
    return {
      ...actual,
      useQuery: () => {
        const val = mockUseSongs();
        const songs = val?.songs ?? [];
        const totalCount = val?.totalCount ?? (Array.isArray(songs) ? songs.length : 0);
        return {
          data: { songs: { songs, totalCount } },
          loading: !!val?.loading,
          fetchMore: vi.fn(),
          refetch: vi.fn(),
        };
      },
    };
  });

  it("renders the query title and passes results to the table", () => {
    render(
      <SidebarProvider>
        <SearchResultsPage />
      </SidebarProvider>,
    );

    expect(screen.getByText(/results for "lofi"/i)).toBeInTheDocument();
    expect(screen.getByText(/1 result/i)).toBeInTheDocument();
    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        songs: sampleSongs,
        sortMode: "BEST_MATCH",
        sortField: null,
      }),
    );
  });

  it("updates sort mode when the table requests it", () => {
    render(
      <SidebarProvider>
        <SearchResultsPage />
      </SidebarProvider>,
    );

    const firstCall = songsTableSpy.mock.calls[0][0];
    act(() => firstCall.onSortChange?.("TITLE_ASC"));

    const latestCall = songsTableSpy.mock.calls.at(-1)?.[0];
    expect(latestCall.sortMode).toBe("TITLE_ASC");
  });

  it("wires filter data into SearchFiltersPanel", () => {
    render(
      <SidebarProvider>
        <SearchResultsPage />
      </SidebarProvider>,
    );

    expect(filtersPanelSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        query: "lofi",
        filters: { artists: [], genres: [] },
      }),
    );
  });

  it("matches snapshot with search results", () => {
    const { container } = render(
      <SidebarProvider>
        <SearchResultsPage />
      </SidebarProvider>,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
