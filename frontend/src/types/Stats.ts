// Definition of statistics-related types

// Definition of TopSong statistics type
export type TopSongStats = {
  id: string;
  title: string;
  artist: string;
  album?: string | null;
  cover?: string | null;
  year?: number | null;
  totalListenSec: number;
};

// Definition of Artist statistics type
export type ArtistStat = {
  artist: string;
  totalListenSec: number;
  cover?: string | null;
};

// Definition of Timeline statistics type
export type TimelinePoint = {
  time: string;
  totalListenSec: number;
};
