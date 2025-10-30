import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import MainButton from "@/components/MainButton";
import { useSongs } from "@/hooks/useSongs";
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
    "hidden md:flex items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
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

  // Fetch songs based on search query, filters, and sorting
  const { songs, loading, error, filters, totalCount } = useSongs({
    first: 200,
    filter: filterInput,
    sortMode,
    sort: sortField ? { field: sortField, order: "ASC" } : undefined,
  });

  // State to manage mobile search field visibility
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  useEffect(() => {
    setIsSearchOpen(false);
    setSortMode("BEST_MATCH");
    setSortField(null);
  }, [query]);

  // Cast songs to Song[] type for SongsTableList
  const songItems = songs as Song[];

  return (
    // The SearchResultsPage component uses the ResponsiveLayout component to maintain consistent layout and styling across the application.
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      {/* Desktop home button
      When on a desk top, ensure the button is visible in the top right corner*/}
      <div className="fixed top-4 right-4 z-50 hidden md:block">
        <MainButton
          onClick={goHome}
          aria-label="Gå tilbake til hjemmesiden"
          title="Tilbake til hjem"
          size="lg"
          sizeClassName="size-15"
          iconSizeOverride={30}
          variant="plain"
          tone="orange"
          className={homeButtonClassName}
          icon={(iconSize) => <Home size={iconSize} />}
        />
      </div>

      {/* Mobile search field (controls isSearchOpen) */}
      <div className="fixed top-15 right-4 z-50 block md:hidden">
        <SearchField onOpenChange={setIsSearchOpen} />
      </div>

      {/* Page content - hide when mobile search is open */}
      <div
        className={`mx-auto w-full max-w-full px-4 md:px-10 md:py-8 transition-opacity duration-200 ${
          isSearchOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        {/* Title + result count */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="leading-none font-extrabold tracking-wide text-3xl md:text-[88px]">
            {query ? `Results for "${query}"` : "Search"}
          </h1>
          <div className="text-[#FFF6DF]/70 text-xl self-end pb-2 whitespace-nowrap">
            {loading ? "" : `${totalCount} result${totalCount === 1 ? "" : "s"}`}
          </div>
        </div>

        {/* Mobile-only: filters under the title */}
        <div className="mt-4 block md:hidden">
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
        </div>

        {/* Main content: songs (full width on mobile) + desktop side filters */}
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex-1 min-w-0 order-2 md:order-1">
            <SelectedSongWindow>
              {(onSelect) => (
                <SongsTableList
                  songs={songItems}
                  loading={loading}
                  error={error as { message?: string } | null}
                  onSelect={onSelect}
                  className="mt-2"
                  sortMode={sortMode}
                  onSortChange={setSortMode}
                  sortField={sortField}
                  onSortFieldChange={setSortField}
                />
              )}
            </SelectedSongWindow>
          </div>

          {/* Desktop-only side filter panel */}
          <div className="order-1 md:order-2 md:w-56 lg:w-60 flex-shrink-0 hidden md:block">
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
          </div>
        </div>
      </div>
    </ResponsiveLayout>
  );
}