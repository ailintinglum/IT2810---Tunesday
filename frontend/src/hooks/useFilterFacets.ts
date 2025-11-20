import { useState, useEffect } from "react";
import { useApolloClient } from "@apollo/client";
import { GET_SONG_FACETS } from "@/apollo/queries";
import type { FilterOption } from "@/types/SongFilters";

type FacetType = "artists" | "genres";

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
        const variables: any = {
          type: params.type,
          search: params.search,
          artistNameSearch: params.artistNameSearch,
          artists: params.selectedArtists && params.selectedArtists.length > 0 ? params.selectedArtists : undefined,
          genres: params.selectedGenres && params.selectedGenres.length > 0 ? params.selectedGenres : undefined,
          year: params.year,
          limit: params.limit,
        };
        // Use cache-first for better performance, except when searching (use network-only for fresh results)
        const fetchPolicy = params.artistNameSearch ? "network-only" : "cache-first";
        const startTime = performance.now();
        const { data } = await client.query({
          query: GET_SONG_FACETS,
          variables,
          fetchPolicy,
        });
        const endTime = performance.now();
        if (Array.isArray(data.songFacets[params.type])) {
          setOptions(data.songFacets[params.type]);
        } else {
          setOptions([]);
        }
      } catch (err) {
        console.error("Error fetching facets:", err);
        setOptions([]);
      }
    };
    fetchFacets();
  }, [params.type, params.search, params.artistNameSearch, params.selectedArtists, params.selectedGenres, params.year, params.limit, client]);
  return options;
}