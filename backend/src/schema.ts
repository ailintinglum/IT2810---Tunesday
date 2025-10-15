import { gql } from "apollo-server";

export const typeDefs = gql`
  scalar DateTime

  type Song {
    id: ID!
    title: String!
    artist: String!
    album: String!
    duration: String
    genre: String!
    cover: String!
    year: Int
    plays: Int
    liked: Boolean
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
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
  }

  input FilterInput {
    search: String
    genre: String
    artist: String
    year: Int
    liked: Boolean
  }

  enum SortField {
    TITLE
    ARTIST
    ALBUM
    GENRE
    YEAR
    PLAYS
  }

  enum SortOrder {
    ASC
    DESC
  }

  input SortInput {
    field: SortField
    order: SortOrder
  }

  # === New/explicit partial update input ===
  input SongUpdateInput {
    title: String
    artist: String
    album: String
    duration: String
    genre: String
    cover: String
    year: Int
    plays: Int
    liked: Boolean
  }

  type Query {
    songs(
      first: Int = 20
      offset: Int = 0
      filter: FilterInput
      sort: SortInput
    ): SongsConnection!

    song(id: ID!): Song

    playlists: [Playlist!]!
    playlist(id: ID!): Playlist
    playlistByName(name: String!): Playlist

    songsByGenre(genre: String!): [Song!]!
    songsByArtist(artist: String!): [Song!]!
    genres: [String!]!
    artists: [String!]!
    songsCount: Int!
    searchSongs(query: String!, limit: Int = 10): [Song!]!
  }

  input AddSongInput {
    title: String!
    artist: String!
    album: String!
    duration: String
    genre: String!
    cover: String!
    year: Int
    plays: Int
    liked: Boolean
  }

  input CreatePlaylistInput {
    name: String!
    songIds: [ID!]
  }

  type Mutation {
    addSong(input: AddSongInput!): Song!
    createPlaylist(input: CreatePlaylistInput!): Playlist!

    # was: updateSong(id: ID!, input: AddSongInput!)
    updateSong(id: ID!, input: SongUpdateInput!): Song

    deleteSong(id: ID!): Boolean!
    toggleLike(id: ID!): Song
    incrementPlays(id: ID!): Song
    addSongToPlaylist(playlistId: ID!, songId: ID!): Playlist!
  }
`;
