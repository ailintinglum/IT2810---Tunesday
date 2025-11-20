import type { Collection, Db, ObjectId } from "mongodb";

// MongoDB representation of a song.
export interface DbSong {
  _id: ObjectId;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  audioUrl?: string;
  favourite?: boolean;
}

// API model for songs (what GraphQL returns)
export interface ApiSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: number;
  genre: string;
  cover: string;
  audioUrl?: string;
  favourite?: boolean;
}

export interface DbPlaylist {
  _id: ObjectId;
  name: string;
  songIds: string[];
  createdAt: string;
}

// API model for playlists (what GraphQL returns)
export interface ApiPlaylist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
}

export interface Context {
  songsCollection: Collection<DbSong>;
  db: Db;
}

export interface PlayStat {
  songId: string;
  artist: string;
  startedAt: string;
  durationSec: number;
}

export interface FilterOption {
  value: string;
  count: number;
}

export type Song = DbSong;
