import { useState } from "react";
import type { SongFilterOptions, FilterOption } from "@/types/SongFilters";
import MainButton from "@/components/MainButton";
import { ChevronUp, ChevronDown, RefreshCw } from "lucide-react";

/**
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

/**
 * SearchFiltersPanel component displays filtering options for songs based on artists and genres.
 * It allows users to select/deselect filters and clear all selections.
 * @param filters - available filter options for artists and genres
 * @param selectedArtists - currently selected artist filters
 * @param selectedGenres - currently selected genre filters
 * @param onToggleArtist - callback to toggle artist filter selection
 * @param onToggleGenre - callback to toggle genre filter selection
 * @param onClear - callback to clear all selected filters
 * @param hasActiveFilters - indicates if there are any active filters
 * @param className - optional additional CSS classes for styling
 * @returns a sidebar panel with filter sections for artists and genres
 */
function FilterSection({
  title,
  options,
  selected,
  onToggle,
  limit = 5,
  enableViewAll = false,
}: {
  title: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
  limit?: number;
  enableViewAll?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  if (!options || options.length === 0) return null;
  const sectionId = `filter-${title.toLowerCase()}`;

  // Filter by search (case-insensitive)
  const filteredOptions = options
    ? options.filter((option) => option.value.toLowerCase().includes(search.toLowerCase()))
    : [];

  // Sort alphabetically for "view all"
  const alphabeticalOptions = [...filteredOptions].sort((a, b) =>
    a.value.localeCompare(b.value, undefined, { sensitivity: "base" })
  );

  // Sort by "best match" (count desc) for limited view
  const bestMatchOptions = [...filteredOptions].sort((a, b) => {
    if (b.count === a.count) {
      return a.value.localeCompare(b.value, undefined, { sensitivity: "base" });
    }
    return b.count - a.count;
  });

  const displayedOptions =
    enableViewAll && showAll ? alphabeticalOptions : bestMatchOptions.slice(0, limit);

  const showTopLabel = enableViewAll && !showAll;

  const groupedOptions = alphabeticalOptions.reduce<{ letter: string; items: FilterOption[] }[]>(
    (groups, option) => {
      const trimmed = option.value.trim();
      const firstChar = trimmed.charAt(0).toUpperCase();
      const letter = firstChar.match(/[A-ZÅÄÖÆØ]/i) ? firstChar : "#";
      const existing = groups.find((group) => group.letter === letter);
      if (existing) {
        existing.items.push(option);
      } else {
        groups.push({ letter, items: [option] });
      }
      return groups;
    },
    []
  );

  const shouldShowViewAll = enableViewAll && filteredOptions.length > limit;

  const handleViewAllToggle = () => {
    setIsOpen(true);
    setShowAll((prev) => !prev);
  };

  return (
    <section aria-label={`${title} filters`}>
      <header className="flex items-center justify-between mb-2 gap-3">
        <div className="flex items-center gap-3">
          <span className="font-bold text-[#FC517C] text-lg sm:text-xl capitalize">
            {title}
          </span>

          {shouldShowViewAll && isOpen && (
            <button
              type="button"
              onClick={handleViewAllToggle}
              className="text-xs font-semibold uppercase tracking-wide mt-2 text-[#FC517C] hover:text-[#FF7C2B] hover:underline cursor-pointer transition"
            >
              {showAll ? "View less" : "View all"}
            </button>
          )}
        </div>
        <span className="relative">
          <MainButton
            icon={() => (isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={`Toggle ${title} filter section`}
            className="w-7 h-7 sm:w-8 sm:h-8 p-0 bg-transparent border-0 rounded-full flex items-center justify-center transition"
          />
          <span className="pointer-events-none absolute inset-0 rounded-full border border-[#FC517C]/30 bg-[#181b1c]/60 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition"></span>
        </span>
      </header>
      {isOpen && (
        <>
          {title === "artists" && (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search artists..."
              className="mb-2 w-full rounded-md px-2 py-1 text-sm font-sans bg-[#222] text-[#FFF6DF] border border-[#FC517C]/30"
              aria-label="Search artists"
            />
          )}

          {showTopLabel && (
            <p className="text-xs uppercase tracking-wide text-[#FFF6DF]/60 mb-2">
              Top 5 best matches
            </p>
          )}
          {enableViewAll && showAll ? (
            <div id={sectionId} className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {groupedOptions.map((group) => (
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
              ))}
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
    </section>
  );
}

export default function SearchFiltersPanel({
  filters,
  selectedArtists,
  selectedGenres,
  onToggleArtist,
  onToggleGenre,
  onClear,
  hasActiveFilters,
  className = "",
}: Props) {
  return (
    <aside
      className={`bg-[#181b1c] border border-[#FC517C]/40 rounded-2xl p-4 shadow-lg ${className}`}
      aria-label="Song filters"
    >
      <header className="flex items-center justify-between mb-4">
        <h2 className="text-[#FFF6DF] text-lg tacking-wide">FILTER BY</h2>
        {hasActiveFilters && (
          <MainButton
            icon={() => <RefreshCw size={14} />}
            onClick={onClear}
            aria-label="Fjern filter"
            className="w-7 h-7 sm:w-8 sm:h-8 p-0.5 sm:p-1 rounded-full flex items-center justify-center"
          />
        )}
      </header>

      <section className="space-y-6 font-sans " aria-label="Available filter categories">
        <FilterSection
          title="ARTISTS"
          options={filters.artists}
          selected={selectedArtists}
          onToggle={onToggleArtist}
          limit={5}
          enableViewAll
        />
        <FilterSection
          title="GENRES"
          options={filters.genres}
          selected={selectedGenres}
          onToggle={onToggleGenre}
          limit={5}
          enableViewAll
        />
      </section>
    </aside>
  );
}
