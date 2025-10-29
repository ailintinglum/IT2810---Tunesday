import { useEffect, useMemo, useState } from "react";
import type { SongFilterInput } from "@/types/SongFilters";

type ToggleHandler = (value: string) => void;

type SearchFilterState = {
  selectedArtists: string[];
  selectedGenres: string[];
  toggleArtist: ToggleHandler;
  toggleGenre: ToggleHandler;
  clearAll: () => void;
  hasSelection: boolean;
  filterInput: SongFilterInput;
};

export function useSearchFilters(searchQuery: string): SearchFilterState {
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  useEffect(() => {
    setSelectedArtists([]);
    setSelectedGenres([]);
  }, [searchQuery]);

  const toggleArtist: ToggleHandler = (artist) => {
    setSelectedArtists((prev) =>
      prev.includes(artist)
        ? prev.filter((item) => item !== artist)
        : [...prev, artist],
    );
  };

  const toggleGenre: ToggleHandler = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((item) => item !== genre)
        : [...prev, genre],
    );
  };

  const clearAll = () => {
    setSelectedArtists([]);
    setSelectedGenres([]);
  };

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
