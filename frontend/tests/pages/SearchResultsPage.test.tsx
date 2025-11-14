import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SearchResultsPage from "../../src/pages/SearchResultsPage";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import type { Song } from "../../src/types/Song";

/**
 * Tests for the SearchResultsPage that verifies that it reads the query from the URL,
 * wires search filters and GraphQL results into the table and filter panel, handles
 * pagination and merging of extra results, reports errors, and drives navigation and UI state.
 */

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
    icon,
    children,
    className,
    disabled,
    title,
    "aria-label": ariaLabel,
  }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: (size: number) => ReactNode }) => (
    <button
      type="button"
      onClick={onClick}
      className={className}
      aria-label={ariaLabel}
      title={title}
      disabled={disabled}
    >
      {typeof icon === "function" ? icon(24) : null}
      {children ?? ariaLabel}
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

  it("loads additional results when the load-more button is clicked", async () => {
    const fetchMore = vi.fn().mockResolvedValue(undefined);
    mockUseQuery.mockReturnValue({
      data: {
        songs: {
          songs: sampleSongs,
          totalCount: 2,
          filters: { artists: [], genres: [] },
        },
      },
      loading: false,
      error: null,
      fetchMore,
    });

    render(<SearchResultsPage />);
    fireEvent.click(screen.getByRole("button", { name: /load more/i }));

    await waitFor(() => expect(fetchMore).toHaveBeenCalled());
  });

  it("merges new results through the updateQuery callback", async () => {
    const fetchMore = vi.fn().mockResolvedValue(undefined);
    const extendedSongs: Song[] = [
      ...sampleSongs,
      {
        ...sampleSongs[0],
        id: "extra",
        title: "Extra Track",
      },
    ];
    mockUseQuery.mockReturnValue({
      data: {
        songs: {
          songs: sampleSongs,
          totalCount: extendedSongs.length,
          filters: { artists: [], genres: [] },
        },
      },
      loading: false,
      error: null,
      fetchMore,
    });

    render(<SearchResultsPage />);
    fireEvent.click(screen.getByRole("button", { name: /load more/i }));

    await waitFor(() => expect(fetchMore).toHaveBeenCalled());
    const [firstCall] = fetchMore.mock.calls;
    const { updateQuery } = (firstCall?.[0] || {}) as {
      updateQuery: (previousResult: unknown, context: { fetchMoreResult?: unknown }) => unknown;
    };
    expect(updateQuery).toBeTypeOf("function");
    const previousResult = {
      songs: {
        songs: sampleSongs,
        totalCount: extendedSongs.length,
        filters: { artists: [], genres: [] },
      },
    };

    const unchanged = updateQuery(previousResult, { fetchMoreResult: undefined });
    expect(unchanged).toBe(previousResult);

    const merged = updateQuery(previousResult, {
      fetchMoreResult: {
        songs: {
          songs: extendedSongs.slice(1),
          totalCount: extendedSongs.length,
          filters: { artists: [], genres: [] },
        },
      },
    }) as typeof previousResult;
    expect(merged.songs.songs).toHaveLength(extendedSongs.length);
    expect(merged.songs.songs.at(-1)?.id).toBe("extra");
  });

  it("logs an error if load more fails", async () => {
    const error = new Error("network");
    const fetchMore = vi.fn().mockRejectedValue(error);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    mockUseQuery.mockReturnValue({
      data: {
        songs: {
          songs: sampleSongs,
          totalCount: 2,
          filters: { artists: [], genres: [] },
        },
      },
      loading: false,
      error: null,
      fetchMore,
    });

    render(<SearchResultsPage />);
    fireEvent.click(screen.getByRole("button", { name: /load more/i }));

    await waitFor(() => expect(fetchMore).toHaveBeenCalled());
    expect(errorSpy).toHaveBeenCalledWith("Error loading more songs:", error);

    errorSpy.mockRestore();
  });

  it("hides the main content when the mobile search field opens", () => {
    render(<SearchResultsPage />);
    fireEvent.click(screen.getByRole("button", { name: /open search/i }));

    const main = document.querySelector("main");
    expect(main).toHaveClass("opacity-0");
  });

  it("resets sorting when the query changes", () => {
    let params = new URLSearchParams("q=lofi");
    mockUseSearchParams.mockImplementation(() => [params]);

    const view = render(<SearchResultsPage />);
    const firstProps = songsTableSpy.mock.calls.at(-1)?.[0];
    act(() => {
      firstProps.onSortChange?.("TITLE_ASC");
      firstProps.onSortFieldChange?.("title");
    });

    params = new URLSearchParams("q=jazz");
    view.rerender(<SearchResultsPage />);

    const latestProps = songsTableSpy.mock.calls.at(-1)?.[0];
    expect(latestProps.sortMode).toBe("BEST_MATCH");
    expect(latestProps.sortField).toBeNull();
  });

  it("renders fallback search heading when no query is provided", () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams("")]);
    mockUseQuery.mockReturnValue({
      data: {
        songs: { songs: [], totalCount: 0, filters: { artists: [], genres: [] } },
      },
      loading: false,
      error: null,
      fetchMore: vi.fn(),
    });

    render(<SearchResultsPage />);
    expect(screen.getByText("SEARCH")).toBeInTheDocument();
    expect(screen.getByText("0 results")).toBeInTheDocument();
  });

  it("navigates home when the desktop button is clicked", () => {
    render(<SearchResultsPage />);
    fireEvent.click(screen.getByRole("button", { name: /go back to homepage/i }));
    expect(mockUseNavigate).toHaveBeenCalledWith("/");
  });
});
