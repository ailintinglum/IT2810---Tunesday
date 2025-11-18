import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import MainButton from "@/components/MainButton";
import { useQuery } from "@apollo/client";
import { GET_SONGS } from "@/apollo/queries";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";
import SearchField from "@/components/SearchField";
import { useSearchFilters } from "@/hooks/useSearchFilters";
import SearchFiltersPanel from "@/components/SearchFiltersPanel";
import type { SongSortMode, SongSortField } from "@/types/SongFilters";

/**
 * SearchResultsPage is the page that displays the search results for a given query.
 * It uses the useSearchParams hook to get the query from the URL and the useSongs hook to fetch the songs.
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
  const [sortMode, setSortMode] = useState<SongSortMode>("BEST_MATCH");
  const [sortField, setSortField] = useState<SongSortField | null>(null);

  // State for true lazy loading
  const [loadingMore, setLoadingMore] = useState(false);

  // True lazy loading with Apollo's fetchMore
  const { data, loading, error, fetchMore } = useQuery(GET_SONGS, {
    variables: {
      first: 10, // Only fetch 10 songs initially
      offset: 0,
      filter: filterInput,
      sortMode,
      sort: sortField ? { field: sortField, order: "ASC" } : undefined,
    },
    notifyOnNetworkStatusChange: true,
  });

  const songs = (data?.songs?.songs as Song[]) || [];
  const totalCount = data?.songs?.totalCount ?? 0;
  const filters = data?.songs?.filters || { artists: [], genres: [] };
  const hasMore = songs.length < totalCount;
  const emptyResultsState = (
    <article className="mt-12 text-center text-[#FFF6DF]/80">
      <hr className="mb-6 h-px w-full bg-[#FC517C] border-0" />
      <p className="text-2xl font-semibold">
        {query ? `No results for “${query}”` : "Start by searching for a song"}
      </p>
    </article>
  );

  // State to manage mobile search field visibility
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  useEffect(() => {
    setIsSearchOpen(false);
    setSortMode("BEST_MATCH");
    setSortField(null);
  }, [query]);

  // True lazy loading function
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;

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

          return {
            ...previousResult,
            songs: {
              ...previousResult.songs,
              songs: [...previousResult.songs.songs, ...fetchMoreResult.songs.songs],
            },
          };
        },
      });
    } catch (err) {
      console.error("Error loading more songs:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    // The SearchResultsPage component uses the ResponsiveLayout component to maintain consistent layout and styling across the application.
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      {/* Desktop home button
      When on a desk top, ensure the button is visible in the top right corner*/}
      <aside className="fixed top-4 right-4 z-50 hidden md:block" aria-label="Navigate home">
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

      {/* Mobile search field (controls isSearchOpen) */}
      <section className="fixed top-15 right-4 z-50 block md:hidden" aria-label="Mobile search">
        <SearchField onOpenChange={setIsSearchOpen} />
      </section>

      {/* Page content - hide when mobile search is open */}
      <main
        className={`mx-auto w-full max-w-full px-4 md:px-10 md:py-8 transition-opacity duration-200 ${
          isSearchOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        aria-labelledby="search-results-heading"
      >
        {/* Title + result count */}
        <header className="flex items-end justify-between gap-4 flex-wrap md:flex-nowrap mt-10">
          <h1
            id="search-results-heading"
            className="whitespace-nowrap leading-relaxed md:leading-none font-bold md:font-extrabold tracking-wide md:tracking-wide text-xl sm:text-2xl md:text-[88px] hyphens-auto"
          >
            {query ? `RESULTS FOR "${query}"` : "SEARCH"}
          </h1>
          <p className="text-[#FFF6DF]/70 text-xl self-end pb-2 whitespace-nowrap">
            {loading ? "" : `${totalCount} result${totalCount === 1 ? "" : "s"}`}
          </p>
        </header>

        {/* Mobile-only: filters under the title */}
        <section className="mt-4 block md:hidden" key="mobile-filters" aria-label="Mobile filters">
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

        {/* Main content: songs (full width on mobile) + desktop side filters */}
        <section className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
          <article className="flex-1 min-w-0 order-2 md:order-1">
            <SelectedSongWindow>
              {(onSelect) => (
                <>
                  <SongsTableList
                    songs={songs}
                    loading={loading}
                    error={error as { message?: string } | null}
                    emptyState={emptyResultsState}
                    onSelect={onSelect}
                    className="mt-2"
                    sortMode={sortMode}
                    onSortChange={setSortMode}
                    sortField={sortField}
                    onSortFieldChange={setSortField}
                  />
                  {/* Load More Button - True Lazy Loading */}
                  {hasMore && !loading && (
                    <div className="flex justify-center mt-8 mb-4 relative">
                      <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="group relative px-8 py-3 bg-[#2b3133] hover:bg-[#2f3436] text-[#FF7C2B] hover:text-[#FC517C] border border-transparent hover:border-[#FC517C] tracking-wide rounded-lg transition-all duration-300 ease-out hover:scale-105 hover:shadow-lg hover:shadow-[#FC517C]/20 transform-gpu disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 will-change-transform"
                      >
                        <span className="relative z-10 font-medium">
                          {loadingMore ? "LOADING..." : "LOAD MORE"}
                        </span>
                        <span className="absolute inset-0 rounded-lg bg-linear-to-r from-[#FC517C]/0 to-[#FF7C2B]/0 group-hover:from-[#FC517C]/10 group-hover:to-[#FF7C2B]/10 transition-all duration-300 ease-out" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </SelectedSongWindow>
          </article>

          {/* Desktop-only side filter panel */}
          <aside
            className="order-1 md:order-2 md:w-56 lg:w-60 shrink-0 hidden md:block md:sticky md:top-4"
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
        </section>
      </main>
    </ResponsiveLayout>
  );
}
