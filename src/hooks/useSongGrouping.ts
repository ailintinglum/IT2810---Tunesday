export type FilterType = "genre" | "artist";

type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  genre: string;
  cover: string;
  year?: number;
  plays?: number;
  liked?: boolean;
};

{/*Provides a helper that groups the songs by either genre or artist and returns the grouped songs. */}
export function useSongGrouping(filterType: FilterType, songs: Song[] = []) {
  const grouped = songs.reduce((acc, song) => {
    const key = filterType === "genre" ? song.genre : song.artist;
    (acc[key] ||= []).push(song);
    return acc;
  }, {} as Record<string, Song[]>);
  return grouped;
}