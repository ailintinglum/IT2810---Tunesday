import { gql, useQuery } from "@apollo/client";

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

// Enhanced paginated songs query with filtering and sorting
export const GET_SONGS = gql`
  ${SONG_FRAGMENT}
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

export const GET_FAVOURITES = gql`
  ${SONG_FRAGMENT}
  query GetFavourites {
    favouriteSongs {
      ...SongFields
    }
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

    listeningTimelineToday {
      time
      totalListenSec
    }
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

export const DELETE_PLAYLIST = gql`
  mutation DeletePlaylist($id: ID!) {
    deletePlaylist(id: $id) {
      id
      name
    }
  }
`;

export const REMOVE_SONG_FROM_PLAYLIST = gql`
  mutation RemoveSongFromPlaylist($playlistId: ID!, $songId: ID!) {
    removeSongFromPlaylist(playlistId: $playlistId, songId: $songId) {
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

export const GET_SONG_FACETS = gql`
  query GetSongFacets(
    $type: String!
    $search: String
    $artistNameSearch: String
    $artists: [String!]
    $genres: [String!]
    $year: Int
    $limit: Int
  ) {
    songFacets(
      type: $type
      search: $search
      artistNameSearch: $artistNameSearch
      artists: $artists
      genres: $genres
      year: $year
      limit: $limit
    ) {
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
`;

export function useMonthlyStats() {
  const { data, loading, error } = useQuery(GET_STATS, {
    fetchPolicy: "cache-and-network",
  });

  return {
    topSong: data?.topSongThisMonth ?? null,
    topArtists: data?.topArtistsThisMonth ?? [],
    timeline: data?.listeningTimelineToday ?? [],
    loading,
    error,
  };
}
