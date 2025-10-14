export const typeDefs = `#graphql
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

  type SongsConnection {
    songs: [Song!]!
    totalCount: Int!
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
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
    field: SortField!
    order: SortOrder!
  }

  input FilterInput {
    search: String
    genre: String
    artist: String
    year: Int
    liked: Boolean
  }

  type Playlist {
    id: ID!
    name: String!
    songIds: [ID!]!
    createdAt: String!
  }

  type Query {
    # Paginated songs with filtering and sorting
    songs(
      first: Int = 20
      offset: Int = 0
      filter: FilterInput
      sort: SortInput
    ): SongsConnection!
    
    # Single song by ID
    song(id: ID!): Song
    
    # Legacy queries for backward compatibility
    songsByGenre(genre: String!): [Song!]!
    songsByArtist(artist: String!): [Song!]!
    
    # Analytics queries
    genres: [String!]!
    artists: [String!]!
    songsCount: Int!
    
    # Search functionality
    searchSongs(query: String!, limit: Int = 10): [Song!]!

    playlists: [Playlist!]!
    playlist(id: ID!): Playlist
  }

  type Mutation {
    addSong(input: SongInput!): Song!
    updateSong(id: ID!, input: SongUpdateInput!): Song
    deleteSong(id: ID!): Boolean!
    toggleLike(id: ID!): Song
    incrementPlays(id: ID!): Song

    createPlaylist(input: PlaylistInput!): Playlist!
  }

  input SongInput {
    title: String!
    artist: String!
    album: String!
    duration: String
    genre: String!
    cover: String!
    year: Int
    plays: Int = 0
    liked: Boolean = false
  }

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

  input PlaylistInput {
    name: String!
    songIds: [ID!]
  }
  
`;