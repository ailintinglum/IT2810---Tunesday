import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import MainButton from "@/components/MainButton";
import { NetworkStatus, useQuery } from "@apollo/client";
import { GET_SONGS } from "@/apollo/queries";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";
import SearchField from "@/components/SearchField";
import { useSearchFilters } from "@/hooks/useSearchFilters";
import SearchFiltersPanel from "@/components/SearchFiltersPanel";
import type { SongSortMode, SongSortField } from "@/types/SongFilters";

/**
 * SearchResultsPage displays song search results based on the user's query from the URL.
 * It supports filtering by artist and genre, sorting, and true lazy loading of results.
 * The page is fully responsive, with dedicated layouts and controls for desktop and mobile.
 * 
 * Features:
 * - Displays search results based on user query
 * - Includes filtering options for artists and genres
 * - Allows sorting of results by various criteria
 * - Responsive design with mobile and desktop layouts
 * - Allows the user to search on mobile devices using a search field
 *
 * Accessibility:
 * - Aria-labels and titles for buttons
 *
 * @returns A React component that displays the search results.
 */
export default function SearchResultsPage() {
  // Get search query from URL parameters
  const [params] = useSearchParams();

  // navigate function for routing to home page
  const navigate = useNavigate();

  // Extract and trim the search query
  const query = (params.get("q") || "").trim();

  // Function to navigate to home page
  const goHome = () => navigate("/");

  // styling for the home button
  const homeButtonClassName = [
    "items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
    "border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B]",
    "hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200",
    "focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer",
  ].join(" ");

  // Custom hook to manage search filters
  const {
    selectedArtists,
    selectedGenres,
    toggleArtist,
    toggleGenre,
    clearAll,
    hasSelection,
    filterInput,
  } = useSearchFilters(query);

  // State for sorting mode and field
  const [sortMode, setSortMode] = useState<SongSortMode>("DEFAULT");
  const [sortField, setSortField] = useState<SongSortField | null>(null);

  // State for true lazy loading
  const [loadingMore, setLoadingMore] = useState(false);

  // True lazy loading with Apollo's fetchMore
  const { data, loading, error, fetchMore, networkStatus } = useQuery(GET_SONGS, {
    variables: {
      first: 10, // Only fetch 10 songs initially
      offset: 0,
      filter: filterInput,
      sortMode,
      sort: sortField ? { field: sortField, order: "ASC" } : undefined,
    },
    notifyOnNetworkStatusChange: true,
  });

  // Removes duplicate songs by ID from a list
  const uniqueSongsById = (list: Song[] = []) => {
    const seen = new Set<string>();
    return list.filter((song) => {
      if (!song?.id || seen.has(song.id)) return false;
      seen.add(song.id);
      return true;
    });
  };

  const songs = uniqueSongsById((data?.songs?.songs as Song[]) || []);
  const isFetchingMore = networkStatus === NetworkStatus.fetchMore;
  const totalCount = data?.songs?.totalCount ?? 0;
  const filters = data?.songs?.filters || { artists: [], genres: [] };
  const hasMore = songs.length < totalCount;
  const isInitialLoading = loading && songs.length === 0;

  // State to manage mobile search field visibility
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Resets search field and sorting when query changes
  useEffect(() => {
    setIsSearchOpen(false);
    setSortMode("DEFAULT");
    setSortField(null);
  }, [query]);

  const emptyStateMessage = `We couldn't find any songs for "${query}"`;

  // True lazy loading function
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

    const restoreScroll =
      typeof window !== "undefined"
        ? (() => {
            const currentY = window.scrollY;
            return () => {
              requestAnimationFrame(() => {
                window.scrollTo({ top: currentY, left: 0, behavior: "auto" });
              });
            };
          })()
        : null;

    setLoadingMore(true);
    try {
      await fetchMore({
        variables: {
          first: 10,
          offset: songs.length,
          filter: filterInput,
          sortMode,
          sort: sortField ? { field: sortField, order: "ASC" } : undefined,
        },
        updateQuery: (previousResult, { fetchMoreResult }) => {
          if (!fetchMoreResult) return previousResult;

          const previousSongs = (previousResult?.songs?.songs as Song[]) || [];
          const newSongs = (fetchMoreResult?.songs?.songs as Song[]) || [];
          return {
            ...previousResult,
            songs: {
              ...previousResult.songs,
              songs: uniqueSongsById([...previousSongs, ...newSongs]),
            },
          };
        },
      });
    } catch (err) {
      console.error("Error loading more songs:", err);
    } finally {
      restoreScroll?.();
      setLoadingMore(false);
    }
  };

  //Renders content
  return (
    // The SearchResultsPage component uses the ResponsiveLayout component to maintain consistent layout and styling  as with other pages
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      {/* Desktop search field */}
      <section className="fixed top-18 right-20 z-50 hidden md:block" aria-label="Desktop search">
        <SearchField onOpenChange={setIsSearchOpen} />
      </section>

      {/* Desktop home button */}
      <aside className="fixed top-4 right-4 z-50 hidden lg:block" aria-label="Navigate home">
        <MainButton
          onClick={goHome}
          aria-label="Go back to homepage"
          title="Back to homepage"
          size="lg"
          sizeClassName="size-15"
          iconSizeOverride={30}
          variant="plain"
          tone="orange"
          className={homeButtonClassName}
          icon={(iconSize) => <Home size={iconSize} />}
        />
      </aside>

      {/* Mobile search field  */}
      <section className="fixed top-15 right-4 z-50 block md:hidden" aria-label="Mobile search">
        <SearchField onOpenChange={setIsSearchOpen} />
      </section>

      {/* Page content hides when mobile search is open */}
      <main
        className={`mx-auto w-full max-w-full px-4 md:px-10 md:py-8 transition-opacity duration-200 ${
          isSearchOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        aria-labelledby="search-results-heading"
      >
        {/* Title and result count */}
        <header className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-2 lg:gap-4 flex-wrap mt-10">
          <h1
            id="search-results-heading"
            className="font-bold md:font-extrabold tracking-wide md:tracking-wide text-xl sm:text-2xl md:text-[88px] md:whitespace-nowrap overflow-wrap-break-word md:leading-none"
            style={{ lineHeight: "1" }}
          >
            {query ? `RESULTS FOR "${query}"` : "SEARCH"}
          </h1>
          <p className="text-[#FFF6DF]/70 text-base sm:text-lg md:text-xl self-start lg:self-end pb-1 lg:pb-2 whitespace-nowrap lg:ml-auto">
            {data ? `${totalCount} result${totalCount === 1 ? "" : "s"}` : ""}
          </p>
        </header>


        {/* for smaller screens the filters are under the title */}
        <section className="mt-7 block lg:hidden" key="mobile-filters" aria-label="Mobile filters">
          <SearchFiltersPanel
            query={query}
            filters={filters}
            selectedArtists={selectedArtists}
            selectedGenres={selectedGenres}
            onToggleArtist={toggleArtist}
            onToggleGenre={toggleGenre}
            onClear={clearAll}
            hasActiveFilters={hasSelection}
            className="w-full"
          />
        </section>

        {/* Main content */}
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex-1 md:max-w-[calc(100%-16rem)] order-2 md:order-1">
            <SelectedSongWindow>
              {(onSelect) => (
                <>
                  <SongsTableList
                    songs={songs}
                    loading={isInitialLoading}
                    error={error as { message?: string } | null}
                    onSelect={onSelect}
                    className="mt-2"
                    emptyStateMessage={emptyStateMessage}
                    sortMode={sortMode}
                    onSortChange={setSortMode}
                    sortField={sortField}
                    onSortFieldChange={setSortField}

                  />
                  {/* Load-more button */}
                  {hasMore && !isInitialLoading && (
                    <div className="flex justify-center mt-8 mb-4 relative">
                      <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="group relative px-8 py-3 bg-[#2b3133] hover:bg-[#2f3436] text-[#FF7C2B] hover:text-[#FC517C] border border-transparent hover:border-[#FC517C] tracking-wide rounded-lg transition-all duration-300 ease-out hover:scale-105 hover:shadow-lg hover:shadow-[#FC517C]/20 transform-gpu disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 will-change-transform"
                      >
                        <span className="relative z-10 font-medium">
                          {loadingMore || isFetchingMore ? "LOADING..." : "LOAD MORE"}
                        </span>
                        <span className="absolute inset-0 rounded-lg bg-linear-to-r from-[#FC517C]/0 to-[#FF7C2B]/0 group-hover:from-[#FC517C]/10 group-hover:to-[#FF7C2B]/10 transition-all duration-300 ease-out" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </SelectedSongWindow>
          </div>

          {/* Desktop-only side filter panel */}
          <aside
            className="order-1 lg:order-2 md:w-56 lg:w-60 shrink-0 hidden lg:block lg:sticky lg:top-4"
            key="desktop-filters"
            aria-label="Desktop filters"
          >
            <SearchFiltersPanel
              query={query}
              filters={filters}
              selectedArtists={selectedArtists}
              selectedGenres={selectedGenres}
              onToggleArtist={toggleArtist}
              onToggleGenre={toggleGenre}
              onClear={clearAll}
              hasActiveFilters={hasSelection}
              className="w-full"
            />
          </aside>
        </div>
      </main>
    </ResponsiveLayout>
  );
}
