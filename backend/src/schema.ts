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
  }

  input FilterInput {
    search: String
    genre: String
    artist: String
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

  input SortInput {
    field: SortField
    order: SortOrder
  }

  input CreatePlaylistInput {
    name: String!
    songIds: [ID!]
  }

  type Query {
    songs(first: Int, offset: Int = 0, filter: FilterInput, sort: SortInput): SongsConnection!

    playlists: [Playlist!]!
    playlistByName(name: String!): Playlist
    searchSongs(query: String!, limit: Int = 50): [Song!]!
    favouriteSongs: [Song!]!
  }

  type Mutation {
    createPlaylist(input: CreatePlaylistInput!): Playlist!
    addSongToPlaylist(playlistId: ID!, songId: ID!): Playlist!
    toggleFavourite(id: ID!): Song!
  }
`;