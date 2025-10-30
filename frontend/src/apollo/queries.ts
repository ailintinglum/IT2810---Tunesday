import { gql, useQuery } from "@apollo/client";
import type { Song } from "../types/Song";
import type { SongSortMode } from "@/types/SongFilters";

// Fragment for consistent song fields
export const SONG_FRAGMENT = gql`
  fragment SongFields on Song {
    id
    title
    artist
    album
    genre
    cover
    favourite
    duration
  }
`;

// Enhanced paginated songs query with filtering and sorting
export const GET_SONGS = gql`
  ${SONG_FRAGMENT}
  query GetSongs($first: Int, $offset: Int = 0, $filter: FilterInput, $sort: SortInput, $sortMode: SongSortMode) {
    songs(first: $first, offset: $offset, filter: $filter, sort: $sort, sortMode: $sortMode) {
      songs {
        ...SongFields
      }
      totalCount
      filters {
        artists {
          value
          count
        }
        genres {
          value
          count
        }
      }
    }
  }
`;

// Single song query
export const GET_SONG = gql`
  ${SONG_FRAGMENT}
  query GetSong($id: ID!) {
    song(id: $id) {
      ...SongFields
    }
  }
`;

// Legacy queries for backward compatibility
export const GET_SONGS_BY_GENRE = gql`
  ${SONG_FRAGMENT}
  query GetSongsByGenre($genre: String!) {
    songsByGenre(genre: $genre) {
      ...SongFields
    }
  }
`;

export const GET_SONGS_BY_ARTIST = gql`
  ${SONG_FRAGMENT}
  query GetSongsByArtist($artist: String!) {
    songsByArtist(artist: $artist) {
      ...SongFields
    }
  }
`;

export const GET_FAVOURITES = gql`
  ${SONG_FRAGMENT}
  query GetFavourites {
    favouriteSongs {
      ...SongFields
    }
  }
`;

// Search functionality
export const SEARCH_SONGS = gql`
  ${SONG_FRAGMENT}
  query SearchSongs($query: String!, $limit: Int = 10) {
    searchSongs(query: $query, limit: $limit) {
      ...SongFields
    }
  }
`;

// Analytics queries
export const GET_GENRES = gql`
  query GetGenres {
    genres
  }
`;

export const GET_ARTISTS = gql`
  query GetArtists {
    artists
  }
`;

export const GET_SONGS_COUNT = gql`
  query GetSongsCount {
    songsCount
  }
`;

export const GET_STATS = gql`
  query GetStats {
    topSongThisMonth {
      id
      title
      artist
      album
      cover
      year
      totalListenSec
    }

    topArtistsThisMonth {
      artist
      totalListenSec
      cover
    }

    listeningTimelineThisMonth {
      time
      totalListenSec
    }
  }
`;

// === Fixed input type names to match server ===

export const ADD_SONG = gql`
  ${SONG_FRAGMENT}
  mutation AddSong($input: AddSongInput!) {
    addSong(input: $input) {
      ...SongFields
    }
  }
`;

export const UPDATE_SONG = gql`
  ${SONG_FRAGMENT}
  mutation UpdateSong($id: ID!, $input: SongUpdateInput!) {
    updateSong(id: $id, input: $input) {
      ...SongFields
    }
  }
`;

export const DELETE_SONG = gql`
  mutation DeleteSong($id: ID!) {
    deleteSong(id: $id)
  }
`;

export const TOGGLE_FAVOURITE = gql`
  ${SONG_FRAGMENT}
  mutation ToggleFavourite($id: ID!) {
    toggleFavourite(id: $id) {
      ...SongFields
    }
  }
`;


export const INCREMENT_PLAYS = gql`
  ${SONG_FRAGMENT}
  mutation IncrementPlays($id: ID!) {
    incrementPlays(id: $id) {
      ...SongFields
    }
  }
`;

// Playlists
export const GET_PLAYLISTS = gql`
  query GetPlaylists {
    playlists {
      id
      name
      songIds
      createdAt
      songs {
        id
        cover
      }
    }
  }
`;

export const GET_PLAYLIST = gql`
  query GetPlaylist($id: ID!) {
    playlist(id: $id) {
      id
      name
      songIds
      createdAt
    }
  }
`;



export const CREATE_PLAYLIST = gql`
  mutation CreatePlaylist($input: CreatePlaylistInput!) {
    createPlaylist(input: $input) {
      id
      name
      songIds
      createdAt
    }
  }
`;

export const ADD_SONG_TO_PLAYLIST = gql`
  mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
    addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
      id
      name
      songIds
      createdAt
    }
  }
`;

export const LOG_PLAY = gql`
  mutation LogPlay($songId: ID!, $durationSec: Int!) {
    logPlay(songId: $songId, durationSec: $durationSec)
  }
`;

export const GET_PLAYLIST_BY_NAME = gql`
  query GetPlaylistByName($name: String!) {
    playlistByName(name: $name) {
      id
      name
      songIds
      createdAt
      songs {
        id
        title
        artist
        genre
        album
        duration
        cover
        audioUrl
      }
    }
  }
`;


// TypeScript helper types (local)
export interface GetSongsVariables {
  first?: number;
  offset?: number;
  filter?: {
    search?: string;
    genre?: string;
    artist?: string;
    year?: number;
  };
  sort?: {
    field: "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR" | "PLAYS";
    order: "ASC" | "DESC";
  };
  sortMode?: SongSortMode;
}

export type SongInput = Omit<Song, "id">

export type SongUpdateInput = Partial<SongInput>

export interface PlaylistInput {
  name: string;
  songIds?: string[];
}

export function useMonthlyStats() {
  const { data, loading, error } = useQuery(GET_STATS, {
    fetchPolicy: "cache-and-network",
  });

  return {
    topSong: data?.topSongThisMonth ?? null,
    topArtists: data?.topArtistsThisMonth ?? [],
    timeline: data?.listeningTimelineThisMonth ?? [],
    loading,
    error,
  };
}
