import { useQuery } from "@apollo/client";
import { GET_SONGS } from "@/apollo/queries";
import type { Song } from "@/types/Song";
import type {
  SongFilterInput,
  SongFilterOptions,
  SongSortMode,
  SongSortInput,
} from "@/types/SongFilters";
import { useMemo } from "react";

// Arguments for useGroupedSongs hook
type UseGroupedSongsArgs = {
  first?: number;
  offset?: number;
  filter?: SongFilterInput;
  sortMode?: SongSortMode;
  sort?: SongSortInput;
};

/**
 * The useGroupedSongs component is a custom React hook that groups songs by a specified property (artist, album, genre).
 * It returns an object where each key is a group value and the value is an array of songs in that group.
 * The hook automatically updates the grouping whenever the input songs or groupBy property changes.
 *
 * Params:
 *   - songs: Array of Song objects to group
 *   - groupBy: Property name to group by (e.g., 'artist', 'album', 'genre')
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
  const songs = useMemo(() => (data?.songs?.songs as Song[]) || [], [data?.songs?.songs]);

  // Group songs by genre
  const groupedSongs = useMemo(
    () =>
      songs.reduce(
        (acc, song) => {
          const key = song.genre;
          (acc[key] ||= []).push(song);
          return acc;
        },
        {} as Record<string, Song[]>,
      ),
    [songs],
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
