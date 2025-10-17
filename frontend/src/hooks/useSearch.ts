import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { SEARCH_SONGS } from "../apollo/queries";
import type { Song } from "../types/Song";

export const useSearch = (searchQuery: string) => {
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Use Apollo Client query
  const { data, loading, error } = useQuery(SEARCH_SONGS, {
    variables: {
      query: debouncedQuery,
      limit: 50,
    },
    skip: !debouncedQuery.trim(),
    errorPolicy: "all",
  });

  return {
    songs: (data?.searchSongs as Song[]) || [],
    loading,
    error,
    query: debouncedQuery,
  };
};