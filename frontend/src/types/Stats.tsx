export type TopSongStats = {
  id: string;
  title: string;
  artist: string;
  album?: string | null;
  cover?: string | null;
  year?: number | null;
  totalListenSec: number;
};

export type ArtistStat = {
  artist: string;
  totalListenSec: number;
  cover?: string | null;
};

export type TimelinePoint = {
  time: string; // ISO timestamp fra backend
  totalListenSec: number; // sekunder lyttet i denne timen/bucketen
};
