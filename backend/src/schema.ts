export const typeDefs = /* GraphQL */ `
  type Song {
    id: ID!
    title: String!
    artist: String!
    album: String!
    duration: String
    genre: String!
    cover: String!
    year: Int
    audioUrl: String
    favourite: Boolean
  }

  type Playlist {
    id: ID!
    name: String!
    songIds: [ID!]!
    createdAt: String!
    songs: [Song!]!
  }

  type SongsConnection {
    songs: [Song!]!
    totalCount: Int!
    filters: SongFilterOptions!
  }

  type FilterOption {
    value: String!
    count: Int!
  }

  type SongFilterOptions {
    artists: [FilterOption!]!
    genres: [FilterOption!]!
  }

  type TopSongStats {
    id: ID!
    title: String!
    artist: String!
    album: String
    cover: String
    year: Int
    totalListenSec: Int!
  }

  type ArtistStat {
    artist: String!
    totalListenSec: Int!
    cover: String
  }

  type TimelinePoint {
    time: String!
    totalListenSec: Int!
  }

  type MonthlyTimelinePoint {
    date: String!
    count: Int!
  }

  type MonthlyStats {
    topSong: MonthlyTopSong
    topArtists: [MonthlyArtistStat!]!
    listeningTimeline: [MonthlyTimelinePoint!]!
  }

  type MonthlyTopSong {
    title: String!
    artist: String!
    cover: String
    year: Int
    playCount: Int!
  }

  type MonthlyArtistStat {
    artist: String!
    cover: String
    playCount: Int!
  }

  input FilterInput {
    search: String
    genre: String
    artist: String
    genres: [String!]
    artists: [String!]
    year: Int
  }

  enum SortField {
    TITLE
    ARTIST
    ALBUM
    GENRE
    YEAR
  }

  enum SortOrder {
    ASC
    DESC
  }

  enum SongSortMode {
    BEST_MATCH
    TITLE_ASC
  }

  input SortInput {
    field: SortField
    order: SortOrder
  }

  input CreatePlaylistInput {
    name: String!
    songIds: [ID!]
  }

  type Query {
    songs(
      first: Int
      offset: Int = 0
      filter: FilterInput
      sort: SortInput
      sortMode: SongSortMode = BEST_MATCH
    ): SongsConnection!

    playlists: [Playlist!]!
    playlistByName(name: String!): Playlist
    searchSongs(query: String!, limit: Int = 50): [Song!]!
    favouriteSongs: [Song!]!

    topSongThisMonth: TopSongStats
    topArtistsThisMonth: [ArtistStat!]!
    listeningTimelineThisMonth: [TimelinePoint!]!

    monthlyStats: MonthlyStats!
  }

  type Mutation {
    createPlaylist(input: CreatePlaylistInput!): Playlist!
    addSongToPlaylist(playlistId: ID!, songId: ID!): Playlist!
    toggleFavourite(id: ID!): Song!
    logPlay(songId: ID!, durationSec: Int!): Boolean!
  }
`;
