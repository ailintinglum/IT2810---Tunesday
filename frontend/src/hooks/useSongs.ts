import { useQuery } from "@apollo/client";
import { GET_SONGS, GET_SONGS_BY_GENRE, GET_SONGS_BY_ARTIST } from "../apollo/queries";
import type { Song } from "@/types/Song";

export const useSongs = () => {
  const { data, loading, error, refetch } = useQuery(GET_SONGS, {
    variables: { first: 100 },
  });

  return {
    songs: (data?.songs?.songs as Song[]) || [],
    loading,
    error,
    refetch,
  };
};

export const useSongsByGenre = (genre: string) => {
  const { data, loading, error } = useQuery(GET_SONGS_BY_GENRE, {
    variables: { genre },
    skip: !genre,
  });

  return {
    songs: (data?.songsByGenre as Song[]) || [],
    loading,
    error,
  };
};

export const useSongsByArtist = (artist: string) => {
  const { data, loading, error } = useQuery(GET_SONGS_BY_ARTIST, {
    variables: { artist },
    skip: !artist,
  });

  return {
    songs: (data?.songsByArtist as Song[]) || [],
    loading,
    error,
  };
};
