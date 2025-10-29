import { useQuery } from "@apollo/client";
import { GET_SONGS, GET_SONGS_BY_GENRE, GET_SONGS_BY_ARTIST } from "../apollo/queries";
import type { Song } from "@/types/Song";
import type {
  SongFilterInput,
  SongFilterOptions,
  SongSortMode,
  SongSortInput,
} from "@/types/SongFilters";

type UseSongsArgs = {
  first?: number;
  offset?: number;
  filter?: SongFilterInput;
  sortMode?: SongSortMode;
  sort?: SongSortInput;
};

export const useSongs = ({
  first = 100,
  offset = 0,
  filter,
  sortMode,
  sort,
}: UseSongsArgs = {}) => {
  const { data, loading, error, refetch } = useQuery(GET_SONGS, {
    variables: {
      first,
      offset,
      filter,
      sortMode,
      sort,
    },
  });

  return {
    songs: (data?.songs?.songs as Song[]) || [],
    totalCount: data?.songs?.totalCount ?? 0,
    filters: (data?.songs?.filters as SongFilterOptions) || { artists: [], genres: [] },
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
