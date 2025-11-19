import { useState } from "react";
import type { SongFilterOptions, FilterOption } from "@/types/SongFilters";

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
}: {
  title: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (!options || options.length === 0) return null;

  const sectionId = `filter-${title.toLowerCase()}`;

  // Render a collapsible filter section
  return (
    <section aria-label={`${title} filters`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group flex w-full items-center justify-between cursor-pointer text-left tracking-wide text-[#FC517C] text-sm uppercase tracking-wide mb-2 transition-colors hover:text-[#FF7C2B]"
        aria-expanded={isOpen}
        aria-controls={sectionId}
        aria-label={`Toggle ${title} filter section`}
        title={`FILTER BY ${title}`}
      >
        <span>{title}</span>
        <span
          className={`inline-block h-0 w-0 border-y-4 border-l-4 border-y-transparent transition-transform transform group-hover:border-l-[#FF7C2B] ${
            isOpen ? "rotate-90 border-l-[#FF7C2B]" : "border-l-[#FC517C]"
          }`}
        />
      </button>
      {isOpen && (
        <ul id={sectionId} className="space-y-1">
          {options.map((option) => {
            const id = `${title}-${option.value}`;
            const isChecked = selected.includes(option.value);
            return (
              <li key={option.value}>
                <label
                  htmlFor={id}
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-sm bg-white/5 hover:bg-white/10 transition cursor-pointer"
                >
                  <span className="inline-flex items-center gap-3">
                    <input
                      id={id}
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggle(option.value)}
                      className="h-4 w-4 accent-[#FC517C]"
                    />
                    <span className="text-[#FFF6DF]">{option.value}</span>
                  </span>
                  <span className="text-[#FFF6DF]/60 text-xs">{option.count}</span>
                </label>
              </li>
            );
          })}
        </ul>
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
        <h2 className="text-[#FFF6DF] text-lg ">FILTER BY</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-sans font-bold text-[#FC517C] hover:text-[#FF7C2B]"
          >
            CLEAR
          </button>
        )}
      </header>

      <section className="space-y-6 font-sans font-extrabold" aria-label="Available filter categories">
        <FilterSection
          title="artists"
          options={filters.artists}
          selected={selectedArtists}
          onToggle={onToggleArtist}
          
        />
        <FilterSection
          title="genres"
          options={filters.genres}
          selected={selectedGenres}
          onToggle={onToggleGenre}
        />
      </section>
    </aside>
  );
}
