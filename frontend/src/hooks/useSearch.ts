import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { SEARCH_SONGS } from "../apollo/queries";
import type { Song } from "../types/Song";

/**
 * useSearch is a custom hook in our project that is used to search for songs in the database.
 * 
 * @param searchQuery - The search query string to look for matching songs
 * @returns An object containing the search results, loading state, error state, and the debounced query.
 */
export const useSearch = (searchQuery: string) => {
  const [debouncedQuery, setDebouncedQuery] = useState("");

  //This useEffect hook adds a debounce to the search input, so that only the query is updated.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  //This useQuery hook uses the SEARCH_SONGS query to get the searched data from the backend.
  //It takes in the debouncedQuery as a variable to search for songs that match the query.
  const { data, loading, error } = useQuery(SEARCH_SONGS, {
    variables: {
      query: debouncedQuery,
      limit: 50,
    },
    skip: !debouncedQuery.trim(),
    errorPolicy: "all",
  });

  //In the return we return the songs, loading state, error state and the debounced query.
  return {
    songs: (data?.searchSongs as Song[]) || [],
    loading,
    error,
    query: debouncedQuery,
  };
};