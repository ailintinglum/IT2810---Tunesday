import { useState, useMemo, useEffect } from "react";
import type { SongFilterOptions, FilterOption } from "@/types/SongFilters";
import MainButton from "@/components/MainButton";
import { ChevronRight, ChevronDown, RefreshCw } from "lucide-react";
import { useFilterFacets } from "@/hooks/useFilterFacets";
import { useDebounce } from "use-debounce"; 

/**
 * the SearchFiltersPanel component renders filter sections for artists and genres.
 * It features collapsible sections, search functionality for artists, and "View all" mode that
 * uses lazy loading, with alphabetical grouping, and a refresh button to clear all active filters
 * 
 * Props for SearchFiltersPanel component
 * filters: available filter options for artists and genres
 * selectedArtists: currently selected artist filters
 * selectedGenres: currently selected genre filters
 * onToggleArtist: callback to toggle artist filter selection
 * onToggleGenre: callback to toggle genre filter selection
 * onClear: callback to clear all selected filters
 * hasActiveFilters: indicates if there are any active filters
 * className: optional additional CSS classes for styling
 */
type Props = {
  query: string;
  filters: SongFilterOptions;
  selectedArtists: string[];
  selectedGenres: string[];
  onToggleArtist: (value: string) => void;
  onToggleGenre: (value: string) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
  className?: string;
};

// Renders a collapsible filter panel with search and view all functionality
function FilterSection({
  title,
  selected,
  onToggle,
  enableViewAll = false,
  selectedArtists = [],
  selectedGenres = [],
  year,
  refreshKey,
  mainQuery,
  initialOptions,
}: {
  title: string;
  selected: string[];
  onToggle: (value: string) => void;
  enableViewAll?: boolean;
  selectedArtists?: string[];
  selectedGenres?: string[];
  year?: number;
  refreshKey: number;
  mainQuery?: string;
  initialOptions: FilterOption[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const [showAll, setShowAll] = useState(false);
  const [allOptionsCached, setAllOptionsCached] = useState<FilterOption[]>([]);

  // Ensure type is exactly 'artists' or 'genres' for backend
  const facetType = title.trim().toLowerCase() === "artists" ? "artists" : "genres";
  
  // Determine if we need to fetch all options (for view all or artist search)
  // Only fetch all if we actually need them (not just when typing)
  const needsAllOptions = showAll || (facetType === "artists" && debouncedSearch && debouncedSearch.length > 0);
  
  // Fetch ALL options once when needed and cache them
  const allOptions: FilterOption[] = useFilterFacets({
    type: facetType,
    search: mainQuery,
    artistNameSearch: undefined, // Always undefined because we filter locally bon the result we already loaded
    selectedArtists,
    selectedGenres,
    year,
    limit: needsAllOptions ? 200 : 5, // Fetch 200 when we need all, otherwise just 5, because you never need all of the artists in the database
  }) ?? [];
  
  // Cache all options when they're fetched 
  useEffect(() => {
    if (needsAllOptions && allOptions.length > 0) {
      setAllOptionsCached(allOptions);
    }
  }, [needsAllOptions, allOptions.length, title]);
  
  // Reset cache when filters change (mainQuery, selectedArtists, selectedGenres, year, refreshKey)
  useEffect(() => {
    setAllOptionsCached([]);
  }, [mainQuery, JSON.stringify(selectedArtists), JSON.stringify(selectedGenres), year, refreshKey]);
  
  // Determine which options to display:
  let options: FilterOption[];
  if (showAll) {
    // "View all" shows all cached options (or all fetched if not cached yet)
    options = allOptionsCached.length > 0 ? allOptionsCached : allOptions;
  } else if (debouncedSearch && facetType === "artists" && debouncedSearch.length > 0) {
    // "Artist" search filter locally in cache
    const searchLower = debouncedSearch.toLowerCase();
    const searchSource = allOptionsCached.length > 0 ? allOptionsCached : allOptions;
    
    // Filter matches and sort: artists starting with the search term comes first
    const filtered = searchSource.filter((opt) => opt.value.toLowerCase().includes(searchLower));
    const sorted = filtered.sort((a, b) => {
      const aLower = a.value.toLowerCase();
      const bLower = b.value.toLowerCase();
      const aStarts = aLower.startsWith(searchLower);
      const bStarts = bLower.startsWith(searchLower);
      
      // Prioritize those that start with the search term
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      
      // If both start or both don't start, sort by count (popularity)
      return b.count - a.count;
    });
    
    options = sorted.slice(0, 5); // Top 5 matching
  } else {
    // Normally shows initial top 5 from main query 
    options = initialOptions.slice(0, 5);
  }
  
  const displayedOptions = options;
  const showTopLabel = enableViewAll && !showAll; 
  
  // Use useMemo to optimize grouping to only recalculate when displayedOptions changes
  const groupedOptions = useMemo(() => {
    const groups = displayedOptions.reduce<{ letter: string; items: FilterOption[] }[]>(
      (acc, option) => {
        const trimmed = option.value.trim();
        const firstChar = trimmed.charAt(0).toUpperCase();
        const letter = firstChar.match(/[A-ZÅÄÖÆØ]/i) ? firstChar : "#";
        const existing = acc.find((group) => group.letter === letter);
        if (existing) {
          existing.items.push(option);
        } else {
          acc.push({ letter, items: [option] });
        }
        return acc;
      },
      []
    ).map(group => ({
      letter: group.letter,
      items: group.items.sort((a, b) => a.value.localeCompare(b.value, 'nb', { sensitivity: 'base' }))
    }));
    
    // Sort categories alphabetically only in 'View all' mode
    if (enableViewAll && showAll) {
      return groups.sort((a, b) => a.letter.localeCompare(b.letter, 'nb', { sensitivity: 'base' }));
    }
    return groups;
  }, [displayedOptions, enableViewAll, showAll]);
  // Toggles between viewing top 5 and all available options
  const handleViewAllToggle = () => {
    setIsOpen(true);
    setShowAll((prev) => {
      const newValue = !prev;
      // Clear search when entering view all mode
      if (newValue) {
        setSearch("");
      }
      return newValue;
    });
  };

  // Only hide section if initial options are empty AND we're not in "show all" mode
  if ((!initialOptions || initialOptions.length === 0) && !showAll) return null;
  const sectionId = `filter-${title.toLowerCase()}`;

  //Renders content
  return (
    <section aria-label={`${title} filters`}>
      <header className="flex items-center justify-between mb-2 gap-3">
        <span className="font-bold text-[#FC517C] text-lg sm:text-xl capitalize">
          {title}
        </span>
        <div className="flex items-center gap-2">
          {enableViewAll && isOpen && (
            <button
              type="button"
              onClick={handleViewAllToggle}
              className="text-xs font-bold uppercase tracking-wide text-[#FC517C] hover:text-[#FF7C2B] hover:underline cursor-pointer transition"
            >
              {showAll ? "View less" : "View all"}
            </button>
          )}
          <MainButton
            icon={() => (isOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />)}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={`Toggle ${title} filter section`}
            variant="plain"
          />
        </div>
      </header>
      {/*Filterpanel and search input for artist*/}
      {isOpen && (
        <>
          {title.toLowerCase() === "artists" && !showAll && (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search artists..."
              className="mb-2 w-full rounded-md px-2 py-1 text-sm font-sans bg-[#222] text-[#FFF6DF] border border-[#FC517C]/30"
              aria-label="Search artists"
            />
          )}
          {search !== debouncedSearch ? ( //Loading state
            <p className="text-[#FFF6DF]/60 text-sm py-3 px-2">
              Searching...
            </p>
            //Message if no songs found
          ) : displayedOptions.length === 0 && debouncedSearch ? (
            <p className="text-[#FFF6DF]/60 text-sm py-3 px-2">
              No results found for "{debouncedSearch}"
            </p>
          ) : (
            <>
            {/*Shows top 5 macthes for artis*/}
              {showTopLabel && (
                <p className="text-xs uppercase tracking-wide text-[#FFF6DF]/60 mb-2">
                  Top 5 best matches
                </p>
              )}
              {enableViewAll && showAll ? (
                <div id={sectionId} className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {displayedOptions.length === 0 ? (
                    <p className="text-[#FFF6DF]/60 text-sm py-3 px-2">
                      Loading all {title.toLowerCase()}...
                    </p>
                  ) : groupedOptions.length === 0 ? (
                    <p className="text-[#FFF6DF]/60 text-sm py-3 px-2">
                      No {title.toLowerCase()} found
                    </p>
                  ) : (
                    groupedOptions.map((group) => (
                    <div key={group.letter} className="space-y-1">
                      <p className="text-[#FFF6DF]/60 text-xs font-semibold uppercase tracking-widest pl-1">
                        {group.letter}
                      </p>
                      {group.items.map((option) => {
                        const id = `${title}-${option.value}`;
                        const isChecked = selected.includes(option.value);
                        return (
                          <label
                            key={option.value}
                            htmlFor={id}
                            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm bg-white/5 hover:bg-white/10 transition cursor-pointer"
                          >
                            <input
                              id={id}
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => onToggle(option.value)}
                              className="h-4 w-4 accent-[#FC517C] mr-2"
                            />
                            <span className="text-[#FFF6DF]">{option.value}</span>
                            <span className="text-[#FFF6DF]/60 text-xs ml-auto">{option.count}</span>
                          </label>
                        );
                      })}
                    </div>
                    ))
                  )}
                </div>
              ) : (
                <ul id={sectionId} className="space-y-1">
                  {displayedOptions.map((option) => {
                    const id = `${title}-${option.value}`;
                    const isChecked = selected.includes(option.value);
                    return (
                      <li key={option.value}>
                        <label
                          htmlFor={id}
                          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm bg-white/5 hover:bg-white/10 transition cursor-pointer"
                        >
                          <input
                            id={id}
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggle(option.value)}
                            className="h-4 w-4 accent-[#FC517C] mr-2"
                          />
                          <span className="text-[#FFF6DF]">{option.value}</span>
                          <span className="text-[#FFF6DF]/60 text-xs ml-auto">{option.count}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}

// Main component that renders the complete filter panel with artist and genre sections
export default function SearchFiltersPanel(props: Props) {
  const {
    query,
    filters,
    selectedArtists,
    selectedGenres,
    onToggleArtist,
    onToggleGenre,
    onClear,
    hasActiveFilters,
    className = "",
  } = props;

  const [refreshKey, setRefreshKey] = useState(0);
  
  // Clears all active filters and refreshes the filter options
  const handleGlobalRefresh = () => {
    onClear();
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <aside
      className={`bg-[#181b1c] border border-[#FC517C]/40 rounded-2xl p-4 shadow-lg ${className}`}
      aria-label="Song filters"
    >
      {/*Filter panel header*/}
      <header className="flex items-center justify-between mb-4">
        <h2 className="text-[#FFF6DF] text-xl tracking-wide">FILTER BY</h2>
        {hasActiveFilters && (
          <MainButton
            icon={() => <RefreshCw size={20} />}
            onClick={handleGlobalRefresh}
            aria-label="refresh filters"
            variant="plain"
          />
        )}
      </header>
        
      <section className="space-y-6 font-sans" aria-label="Available filter categories">
        {/*Artist filter section */}
        <FilterSection
          title="ARTISTS"
          selected={selectedArtists}
          onToggle={onToggleArtist}
          enableViewAll={true}
          selectedArtists={selectedArtists}
          selectedGenres={selectedGenres}
          year={filters.year}
          refreshKey={refreshKey}
          mainQuery={query}
          initialOptions={filters.artists}
        />
        {/*Genres filter section*/}
        <FilterSection
          title="GENRES"
          selected={selectedGenres}
          onToggle={onToggleGenre}
          enableViewAll={true}
          selectedArtists={selectedArtists}
          selectedGenres={selectedGenres}
          year={filters.year}
          refreshKey={refreshKey}
          mainQuery={query}
          initialOptions={filters.genres}
        />
      </section>
    </aside>
  );
}
