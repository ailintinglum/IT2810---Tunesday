import type { Song } from "../types/Song";
export type FilterType = "genre" | "artist";

{
  /*Provides a helper that groups the songs by either genre or artist and returns the grouped songs. */
}
export function useSongGrouping(filterType: FilterType, songs: Song[] = []) {
  const grouped = songs.reduce((acc, song) => {
    const key = filterType === "genre" ? song.genre : song.artist;
    (acc[key] ||= []).push(song);
    return acc;
  },
    {} as Record<string, Song[]>,
  );
  return grouped;
}
