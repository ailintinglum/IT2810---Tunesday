import { useState, useEffect } from "react";
import { useApolloClient } from "@apollo/client";
import { GET_SONG_FACETS } from "@/apollo/queries";
import type { FilterOption } from "@/types/SongFilters";

type FacetType = "artists" | "genres";

/**
 * The useFilterFacets is a custom React hook that gets filter options (artist or genres) for song search panels.
 * It uses queries to the backend with Apollo Client, supports cache and network fetch policies.
 * It returns an array of filter options and updates results when the filter parameters change.
 * Params:
 *   - type: 'artists' or 'genres' 
 *   - search: optional search string for filtering
 *   - artistNameSearch: optional search for artist names
 *   - selectedArtists: array of selected artist IDs
 *   - selectedGenres: array of selected genre IDs
 *   - year: optional year filter
 *   - limit: optional result limit
 */

interface UseFilterFacetsParams {
  type: FacetType;
  search?: string;
  artistNameSearch?: string;
  selectedArtists?: string[];
  selectedGenres?: string[];
  year?: number;
  limit?: number;
}

export function useFilterFacets(params: UseFilterFacetsParams): FilterOption[] {
  const client = useApolloClient();
  const [options, setOptions] = useState<FilterOption[]>([]);
  useEffect(() => {
    const fetchFacets = async () => {
      try {
        // Map frontend filter state to backend variables
        const variables = {
          type: params.type,
          search: params.search,
          artistNameSearch: params.artistNameSearch,
          artists: params.selectedArtists?.length ? params.selectedArtists : undefined,
          genres: params.selectedGenres?.length ? params.selectedGenres : undefined,
          year: params.year,
          limit: params.limit,
        };
        // Use cache-first for better performance, except when searching
        const fetchPolicy = params.artistNameSearch ? "network-only" : "cache-first";
        const { data } = await client.query({
          query: GET_SONG_FACETS,
          variables,
          fetchPolicy,
        });
        setOptions(data.songFacets[params.type] || []);
      } catch (err) {
        console.error("Error fetching facets:", err);
        setOptions([]);
      }
    };
    fetchFacets();
  }, [
    params.type,
    params.search,
    params.artistNameSearch,
    params.selectedArtists,
    params.selectedGenres,
    params.year,
    params.limit,
    client,
  ]);
  return options;
}
