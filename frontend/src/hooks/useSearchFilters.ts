import { useEffect, useMemo, useState } from "react";
import type { SongFilterInput } from "@/types/SongFilters";

// Handler type for toggling filter selections
type ToggleHandler = (value: string) => void;

// State and handlers returned by useSearchFilters hook
type SearchFilterState = {
  selectedArtists: string[];
  selectedGenres: string[];
  toggleArtist: ToggleHandler;
  toggleGenre: ToggleHandler;
  clearAll: () => void;
  hasSelection: boolean;
  filterInput: SongFilterInput;
};

/**
 * useSearchFilters is a custom hook that manages search filters for artists and genres.
 * @param searchQuery - The current search query string
 * @returns An object containing the current filter state and helper functions
 */
export function useSearchFilters(searchQuery: string): SearchFilterState {
  // State for selected artists and genres
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);

  // State for selected genres
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  // Reset selected filters when the search query changes
  useEffect(() => {
    setSelectedArtists([]);
    setSelectedGenres([]);
  }, [searchQuery]);

  // Handlers to toggle artist and genre selections
  const toggleArtist: ToggleHandler = (artist) => {
    setSelectedArtists((prev) =>
      prev.includes(artist)
        ? prev.filter((item) => item !== artist)
        : [...prev, artist],
    );
  };

  // Handler to toggle genre selection
  const toggleGenre: ToggleHandler = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((item) => item !== genre)
        : [...prev, genre],
    );
  };

  // Handler to clear all selected filters
  const clearAll = () => {
    setSelectedArtists([]);
    setSelectedGenres([]);
  };

  // Memoized filter input object for querying
  const filterInput = useMemo<SongFilterInput>(
    () => ({
      search: searchQuery || undefined,
      artists: selectedArtists.length > 0 ? selectedArtists : undefined,
      genres: selectedGenres.length > 0 ? selectedGenres : undefined,
    }),
    [searchQuery, selectedArtists, selectedGenres],
  );

  const hasSelection = selectedArtists.length > 0 || selectedGenres.length > 0;

  return {
    selectedArtists,
    selectedGenres,
    toggleArtist,
    toggleGenre,
    clearAll,
    hasSelection,
    filterInput,
  };
}
