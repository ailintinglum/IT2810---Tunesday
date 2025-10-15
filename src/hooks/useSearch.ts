import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { gql } from '@apollo/client';

const SEARCH_SONGS = gql`
  query SearchSongs($query: String!, $limit: Int) {
    searchSongs(query: $query, limit: $limit) {
      id
      title
      artist
      album
      duration
      genre
      cover
      year
      plays
      liked
    }
  }
`;

export const useSearch = (searchQuery: string) => {
  const [debouncedQuery, setDebouncedQuery] = useState('');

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
      limit: 50 
    },
    skip: !debouncedQuery.trim(),
    errorPolicy: 'all'
  });

  return {
    songs: data?.searchSongs || [],
    loading,
    error,
    query: debouncedQuery,
  };
};