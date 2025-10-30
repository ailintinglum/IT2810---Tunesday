import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/buttons/HomeButton";
import { useSongs } from "@/hooks/useSongs";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";
import SearchField from "@/components/SearchField";
import { useSearchFilters } from "@/hooks/useSearchFilters";
import SearchFiltersPanel from "@/components/SearchFiltersPanel";
import type { SongSortMode, SongSortField } from "@/types/SongFilters";

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim();

  const {
    selectedArtists,
    selectedGenres,
    toggleArtist,
    toggleGenre,
    clearAll,
    hasSelection,
    filterInput,
  } = useSearchFilters(query);

  const [sortMode, setSortMode] = useState<SongSortMode>("BEST_MATCH");
  const [sortField, setSortField] = useState<SongSortField | null>(null);

  const { songs, loading, error, filters, totalCount } = useSongs({
    first: 200,
    filter: filterInput,
    sortMode,
    sort: sortField ? { field: sortField, order: "ASC" } : undefined,
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  useEffect(() => {
    setIsSearchOpen(false);
    setSortMode("BEST_MATCH");
    setSortField(null);
  }, [query]);

  const songItems = songs as Song[];

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      <div className="fixed top-4 right-4 z-50 hidden md:block">
        <HomeButton />
      </div>
      <div className="fixed top-15 right-4 z-50 block md:hidden">
        <SearchField onOpenChange={setIsSearchOpen} />
      </div>

      <div
        className={`mx-auto w-full max-w-full px-4 md:px-10 md:py-8 transition-opacity duration-200 ${isSearchOpen ? "opacity-0 pointer-events-none" : "opacity-100"} ${isSearchOpen ? "p-0" : "p-0"}`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="leading-none font-extrabold tracking-wide text-1xl sm:text-3xl md:text-3xl lg:text-3xl">
            {query ? `Results for "${query}"` : "Search"}
          </h1>
          <div className="text-[#FFF6DF]/70 text-xl self-end pb-2 whitespace-nowrap ml-auto">
            {loading ? "" : `${totalCount} result${totalCount === 1 ? "" : "s"}`}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-6 md:flex-row md:items-start">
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

          <div className="order-1 md:order-2 md:w-56 lg:w-60 flex-shrink-0">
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
