export const typeDefs = /* GraphQL */ `
  # GraphQL schema describing songs, playlists, and listening analytics.
  # Core media entity mirrored from MongoDB documents.
  type Song {
    id: ID!
    title: String!
    artist: String!
    album: String!
    duration: Int!
    genre: String!
    cover: String!
    audioUrl: String
    year: Int
    favourite: Boolean
  }

  # Collection of songs curated by the user.
  type Playlist {
    id: ID!
    name: String!
    songIds: [ID!]!
    createdAt: String!
    songs: [Song!]!
  }

  # Encapsulates song results alongside pagination details and available filters.
  type SongsConnection {
    songs: [Song!]!
    totalCount: Int!
    filters: SongFilterOptions!
  }

  # Lightweight value/count pair for building filters.
  type FilterOption {
    value: String!
    count: Int!
  }

  # Aggregated facets for use in the client-side filtering UI.
  type SongFilterOptions {
    artists: [FilterOption!]!
    genres: [FilterOption!]!
  }

  # Aggregated metrics for the user's most played song in the current month.
  type TopSongStats {
    id: ID!
    title: String!
    artist: String!
    album: String
    cover: String
    year: Int
    totalListenSec: Int!
  }

  # Aggregated metrics for artists over the current month.
  type ArtistStat {
    artist: String!
    totalListenSec: Int!
    cover: String
  }

  # Timestamped listening totals for charting activity.
  type TimelinePoint {
    time: String!
    totalListenSec: Int!
  }

  # Normalized timeline point used in month-long charts.
  type MonthlyTimelinePoint {
    date: String!
    count: Int!
  }

  # Summarizes listening behavior for the trailing month.
  type MonthlyStats {
    # Song with highest engagement in the month.
    topSong: MonthlyTopSong
    # Artists ranked by monthly listens.
    topArtists: [MonthlyArtistStat!]!
    # Series representing daily or weekly activity.
    listeningTimeline: [MonthlyTimelinePoint!]!
  }

  # Snapshot of the top-ranked song in the monthly stats response.
  type MonthlyTopSong {
    title: String!
    artist: String!
    cover: String
    playCount: Int!
  }

  # Snapshot of the leading artists returned within monthly stats.
  type MonthlyArtistStat {
    artist: String!
    cover: String
    playCount: Int!
  }

  # Flexible filtering arguments accepted by the songs query.
  input FilterInput {
    search: String
    genre: String
    artist: String
    genres: [String!]
    artists: [String!]
  }

  # Supported fields for server-side sorting.
  enum SortField {
    TITLE
    ARTIST
    ALBUM
    GENRE
    YEAR
  }

  # Ascending or descending sort direction.
  enum SortOrder {
    ASC
    DESC
  }

  # Higher-level sort presets the client can request.
  enum SongSortMode {
    BEST_MATCH
    TITLE_ASC
  }

  # Wraps field + direction when clients need fine-grained sorting.
  input SortInput {
    field: SortField
    order: SortOrder
  }

  # Payload used to create playlists from selected songs.
  input CreatePlaylistInput {
    name: String!
    songIds: [ID!]
  }

  # Read operations exposed by the API.
  type Query {
    # Fetch songs with optional pagination, sorting, and faceted filtering.
    songs(
      first: Int
      offset: Int = 0
      filter: FilterInput
      sort: SortInput
      sortMode: SongSortMode = BEST_MATCH
    ): SongsConnection!

    # Facet query for filter panel
    songFacets(
      type: String!
      search: String
      artistNameSearch: String
      genre: String
      artist: String
      genres: [String!]
      artists: [String!]
      year: Int
      limit: Int
    ): SongFilterOptions!

    # Load every playlist with resolved song references.
    playlists: [Playlist!]!
    # Look up a playlist via its unique name.
    playlistByName(name: String!): Playlist
    # Text-based search helper used for quick find experiences.
    searchSongs(query: String!, limit: Int = 50): [Song!]!
    # Convenience query listing the user's favourite songs.
    favouriteSongs: [Song!]!

    # Key stats derived from current-month listening behavior.
    topSongThisMonth: TopSongStats
    topArtistsThisMonth: [ArtistStat!]!
    # Hourly breakdown of today's listening activity.
    listeningTimelineThisMonth: [TimelinePoint!]!
    # Combined overview including top songs, artists, and activity timeline.
    monthlyStats: MonthlyStats!
  }

  # Write operations for manipulating playlists and logging activity.
  type Mutation {
    # Create a new playlist and persist it to MongoDB.
    createPlaylist(input: CreatePlaylistInput!): Playlist!
    # Push an existing song into a playlist by ID.
    addSongToPlaylist(playlistId: ID!, songId: ID!): Playlist!
    # Remove an existing song from a playlist by ID.
    removeSongFromPlaylist(playlistId: ID!, songId: ID!): Playlist!
    # Delete a playlist by ID.
    deletePlaylist(id: ID!): Playlist!
    # Toggle the favourite flag for a given song.
    toggleFavourite(id: ID!): Song!
    # Record a play event so analytics remain accurate.
    logPlay(songId: ID!, durationSec: Int!): Boolean!
  }
`;
