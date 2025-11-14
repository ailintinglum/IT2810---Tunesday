import { gql, useQuery } from "@apollo/client";

/**
 * GraphQL Fragments and Queries used throughout the frontend application.
 * Includes song fields, paginated song queries with filtering and sorting,
 * favourite songs, statistics, and playlist management.
 */

// Fragment for consistent song fields
export const SONG_FRAGMENT = gql`
  fragment SongFields on Song {
    id
    title
    artist
    album
    audioUrl
    genre
    cover
    favourite
    duration
  }
`;

/**
 * Enhanced paginated songs query with filtering and sorting
 * returns song list, total count, and available filters.
 */
export const GET_SONGS = gql`
  ${SONG_FRAGMENT}
  query GetSongs(
    $first: Int
    $offset: Int = 0
    $filter: FilterInput
    $sort: SortInput
    $sortMode: SongSortMode
  ) {
  query GetSongs(
    $first: Int
    $offset: Int = 0
    $filter: FilterInput
    $sort: SortInput
    $sortMode: SongSortMode
  ) {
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

/**
 * Query to fetch favourite songs of the user
 * returns a list of favourite songs with standard fields.
 */
export const GET_FAVOURITES = gql`
  ${SONG_FRAGMENT}
  query GetFavourites {
    favouriteSongs {
      ...SongFields
    }
  }
`;

/**
 * Query to fetch monthly statistics
 * includes top song, top artists, and listening timeline.
 */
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

/**
 * Mutation to toggle a song's favourite status
 * returns the updated song fields after toggling.
 */
export const TOGGLE_FAVOURITE = gql`
  ${SONG_FRAGMENT}
  mutation ToggleFavourite($id: ID!) {
    toggleFavourite(id: $id) {
      ...SongFields
    }
  }
`;

/**
 * Query to fetch all playlists
 * returns playlist details including song IDs and cover images.
 */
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

/**
 * Mutation to create a new playlist
 * returns the created playlist details.
 */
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

/**
 * Mutation to add a song to a playlist
 * returns the updated playlist details after addition.
 */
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

/**
 * Mutation to log a song play event
 * records the play duration for analytics.
 */
export const LOG_PLAY = gql`
  mutation LogPlay($songId: ID!, $durationSec: Int!) {
    logPlay(songId: $songId, durationSec: $durationSec)
  }
`;

/**
 * Query to fetch a playlist by its name
 * returns playlist details including songs.
 */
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

/**
 * hook to fetch and return monthly statistics
 * @returns top song, top artists, timeline, loading state, and error
 */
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
