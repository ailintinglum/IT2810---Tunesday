import { useQuery } from "@apollo/client";
import { GET_SONGS } from "../apollo/queries";
import type { Song } from "@/types/Song";
import type {
  SongFilterInput,
  SongFilterOptions,
  SongSortMode,
  SongSortInput,
} from "@/types/SongFilters";

// Arguments for useGroupedSongs hook
type UseGroupedSongsArgs = {
  first?: number;
  offset?: number;
  filter?: SongFilterInput;
  sortMode?: SongSortMode;
  sort?: SongSortInput;
};

/** Custom hook to fetch and group songs by genre
 *
 * @return An object containing songs, grouped songs, total count, filters, loading state, error state, and refetch function
 */
export const useGroupedSongs = ({
  first = 100,
  offset = 0,
  filter,
  sortMode,
  sort,
}: UseGroupedSongsArgs = {}) => {
  const { data, loading, error, refetch } = useQuery(GET_SONGS, {
    variables: {
      first,
      offset,
      filter,
      sortMode,
      sort,
    },
  });

  // Extract songs from the query data
  const songs = (data?.songs?.songs as Song[]) || [];

  // Group songs by genre
  const groupedSongs = songs.reduce(
    (acc, song) => {
      const key = song.genre;
      (acc[key] ||= []).push(song);
      return acc;
    },
    {} as Record<string, Song[]>,
  );

  return {
    songs,
    groupedSongs,
    totalCount: data?.songs?.totalCount ?? 0,
    filters: (data?.songs?.filters as SongFilterOptions) || { artists: [], genres: [] },
    loading,
    error,
    refetch,
  };
};
