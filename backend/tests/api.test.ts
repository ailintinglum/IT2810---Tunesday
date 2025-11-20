import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { ApolloServer } from "@apollo/server";
import { MongoClient, type Db, type Collection, ObjectId } from "mongodb";

import { typeDefs } from "../src/schema";
import {
  resolvers,
  type Context,
  type DbSong,
  type ApiSong,
  type ApiPlaylist,
} from "../src/resolvers";

type GraphQLData<T> = NonNullable<T>;

// This test file is a full end-to-end test of the public GraphQL API
// Pre-generated ObjectIds we will reuse for deterministic assertions
const songIds = {
  aurora: new ObjectId("65b0c0a0a0a0a0a0a0a0a0a1"),
  midnight: new ObjectId("65b0c0a0a0a0a0a0a0a0a0a2"),
  fjord: new ObjectId("65b0c0a0a0a0a0a0a0a0a0a3"),
};

// Base seed data for the songs collection which pretends we already have songs in the DB before the app runs.
const baseSongs: DbSong[] = [
  {
    _id: songIds.aurora,
    title: "Aurora Skies",
    artist: "Freya Sol",
    album: "Polar Nights",
    duration: "03:45",
    genre: "Pop",
    cover: "https://example.com/aurora.jpg",
    year: 2024,
    favourite: false,
    audioUrl: "https://example.com/audio/aurora.mp3",
  },
  {
    _id: songIds.midnight,
    title: "Midnight Express",
    artist: "Oslo Lines",
    album: "Rails",
    duration: "04:10",
    genre: "Electronic",
    cover: "https://example.com/midnight.jpg",
    year: 2023,
    favourite: false,
    audioUrl: "https://example.com/audio/midnight.mp3",
  },
  {
    _id: songIds.fjord,
    title: "Fjord Echoes",
    artist: "Mari Wave",
    album: "Tidal",
    duration: "05:20",
    genre: "Ambient",
    cover: "https://example.com/fjord.jpg",
    year: 2022,
    favourite: false,
    audioUrl: "https://example.com/audio/fjord.mp3",
  },
];

describe("GraphQL API end-to-end", () => {
  // These are created once and reused in the tests
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let songsCollection: Collection<DbSong>;
  let server: ApolloServer<Context>;

  // simulates a client making a query/mutation
  async function runOperation<T>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<GraphQLData<T>> {
    const response = await server.executeOperation<T>(
      { query, variables },
      {
        contextValue: { db, songsCollection },
      },
    );
    if (response.body.kind !== "single") {
      throw new Error("Expected a single GraphQL response");
    }

    const { singleResult } = response.body;

    // If the GraphQL operation had any resolver errors, fail loudly here so the test doesn't silently pass with partial data
    if (singleResult.errors?.length) {
      throw new Error(singleResult.errors.map((e) => e.message).join("\n"));
    }

    if (!singleResult.data) {
      throw new Error("GraphQL response did not contain data");
    }

    return singleResult.data;
  }

  async function executeRawOperation<T>(
    query: string,
    variables?: Record<string, unknown>,
  ) {
    return server.executeOperation<T>(
      { query, variables },
      {
        contextValue: { db, songsCollection },
      },
    );
  }

  // reset DB state before each test run
  async function seedDatabase() {
    await Promise.all([
      songsCollection.deleteMany({}),
      db.collection("playlists").deleteMany({}),
      db.collection("stats").deleteMany({}),
    ]);

    await songsCollection.insertMany(
      baseSongs.map((song) => ({
        ...song,
        favourite: false,
      })),
    );
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();

    client = new MongoClient(uri);
    await client.connect();

    db = client.db("tunesday-test");
    songsCollection = db.collection<DbSong>("songs");

    await songsCollection.createIndex({
      title: "text",
      artist: "text",
      album: "text",
      genre: "text",
    });

    // Spin up an ApolloServer using the real schema + resolvers.
    server = new ApolloServer<Context>({
      typeDefs,
      resolvers,
    });

    await server.start();
  });

  afterAll(async () => {
    // Clean shutdown after the test suite finishes:
    await server.stop();
    await client.close();
    await mongo.stop();
  });

  beforeEach(async () => {
    // Re-seed data so every test starts fresh.
    await seedDatabase();
  });

  describe("Snapshot Tests", () => {
    it("matches snapshot for GraphQL schema structure", () => {
      // Snapshot the schema to detect any breaking changes
      const schemaSnapshot = typeDefs
        .split('\n')
        .filter(line => line.trim() && !line.trim().startsWith('#'))
        .map(line => line.trim())
        .join('\n');
      
      expect(schemaSnapshot).toMatchSnapshot();
    });

    it("matches snapshot for songs query response shape", async () => {
      const SONGS_QUERY = `
        query Songs {
          songs(first: 1) {
            totalCount
            songs {
              id
              title
              artist
              album
              duration
              genre
              cover
              year
              favourite
            }
            filters {
              genres {
                value
                count
              }
              artists {
                value
                count
              }
            }
          }
        }
      `;

      const result = await runOperation<{
        songs: {
          totalCount: number;
          songs: ApiSong[];
          filters: {
            genres: { value: string; count: number }[];
            artists: { value: string; count: number }[];
          };
        };
      }>(SONGS_QUERY);

      // Normalize dynamic data for stable snapshots
      const snapshotData = {
        totalCount: result.songs.totalCount,
        songCount: result.songs.songs.length,
        firstSong: result.songs.songs[0] ? {
          ...result.songs.songs[0],
          id: "[ObjectId]",
        } : null,
        filters: result.songs.filters,
      };

      expect(snapshotData).toMatchSnapshot();
    });

    it("matches snapshot for playlist response shape", async () => {
      const createResult = await runOperation<{
        createPlaylist: ApiPlaylist;
      }>(
        `
          mutation CreatePlaylist($input: CreatePlaylistInput!) {
            createPlaylist(input: $input) {
              id
              name
              songIds
              createdAt
            }
          }
        `,
        {
          input: {
            name: "Test Playlist",
            songIds: [songIds.aurora.toHexString()],
          },
        },
      );

      const snapshotData = {
        ...createResult.createPlaylist,
        id: "[ObjectId]",
        createdAt: "[ISO DateTime]",
      };

      expect(snapshotData).toMatchSnapshot();
    });

    it("matches snapshot for favourite toggle response shape", async () => {
      const result = await runOperation<{
        toggleFavourite: ApiSong;
      }>(
        `
          mutation ToggleFavourite($id: ID!) {
            toggleFavourite(id: $id) {
              id
              title
              artist
              favourite
            }
          }
        `,
        { id: songIds.aurora.toHexString() },
      );

      const snapshotData = {
        ...result.toggleFavourite,
        id: "[ObjectId]",
      };

      expect(snapshotData).toMatchSnapshot();
    });

    it("matches snapshot for search results response shape", async () => {
      const result = await runOperation<{
        searchSongs: ApiSong[];
      }>(
        `
          query SearchSongs($query: String!) {
            searchSongs(query: $query) {
              id
              title
              artist
              genre
            }
          }
        `,
        { query: "Aurora" },
      );

      const snapshotData = result.searchSongs.map(song => ({
        ...song,
        id: "[ObjectId]",
      }));

      expect(snapshotData).toMatchSnapshot();
    });

    it("matches snapshot for monthly stats response shape", async () => {
      // Add some listening data first
      await runOperation(
        `
          mutation LogPlay($songId: ID!, $duration: Int!) {
            logPlay(songId: $songId, durationSec: $duration)
          }
        `,
        { songId: songIds.midnight.toHexString(), duration: 180 },
      );

      const result = await runOperation<{
        monthlyStats: {
          topSong: {
            title: string;
            artist: string;
            cover: string | null;
            playCount: number;
          } | null;
          topArtists: { artist: string; cover: string | null; playCount: number }[];
          listeningTimeline: { date: string; count: number }[];
        };
      }>(
        `
          query MonthlyStats {
            monthlyStats {
              topSong {
                title
                artist
                cover
                playCount
              }
              topArtists {
                artist
                cover
                playCount
              }
              listeningTimeline {
                date
                count
              }
            }
          }
        `,
      );

      const snapshotData = {
        topSong: result.monthlyStats.topSong,
        topArtistsCount: result.monthlyStats.topArtists.length,
        firstArtist: result.monthlyStats.topArtists[0] || null,
        timelineLength: result.monthlyStats.listeningTimeline.length,
        hasTimelineData: result.monthlyStats.listeningTimeline.length > 0,
      };

      expect(snapshotData).toMatchSnapshot();
    });
  });

  // Covers Query.songs end to end including filter facets and custom sort modes
  it("returns filtered song pages with accurate facets and sort modes", async () => {
    const SONGS_QUERY = `
      query Songs($first: Int, $offset: Int, $filter: FilterInput, $sort: SortInput, $sortMode: SongSortMode) {
        songs(first: $first, offset: $offset, filter: $filter, sort: $sort, sortMode: $sortMode) {
          totalCount
          songs {
            id
            title
            artist
            genre
            year
          }
          filters {
            genres {
              value
              count
            }
            artists {
              value
              count
            }
          }
        }
      }
    `;

    const filtered = await runOperation<{
      songs: {
        totalCount: number;
        songs: Pick<ApiSong, "id" | "title" | "artist" | "genre" | "year">[];
        filters: {
          genres: { value: string; count: number }[];
          artists: { value: string; count: number }[];
        };
      };
    }>(SONGS_QUERY, {
      first: 5,
      offset: 0,
      filter: { search: "Aurora", genre: "Pop" },
      sort: { field: "TITLE", order: "DESC" },
    });

    expect(filtered.songs.totalCount).toBe(1);
    expect(filtered.songs.songs).toEqual([
      expect.objectContaining({
        id: songIds.aurora.toHexString(),
        title: "Aurora Skies",
        artist: "Freya Sol",
        genre: "Pop",
        year: 2024,
      }),
    ]);
    expect(filtered.songs.filters.genres).toEqual([{ value: "Pop", count: 1 }]);
    expect(filtered.songs.filters.artists).toEqual([{ value: "Freya Sol", count: 1 }]);

    const alphabetical = await runOperation<{
      songs: {
        songs: Pick<ApiSong, "id" | "title">[];
      };
    }>(SONGS_QUERY, {
      first: 2,
      offset: 0,
      sortMode: "TITLE_ASC",
    });

    expect(alphabetical.songs.songs.map((song) => song.title)).toEqual([
      "Aurora Skies",
      "Fjord Echoes",
    ]);
  });

  // Covers playlist lifecycle, favourite toggling, playlist resolvers, and Query.playlists ordering
  it("manages favourites and playlists across queries and resolvers", async () => {
    const toggle = await runOperation<{
      toggleFavourite: ApiSong;
    }>(
      `
        mutation ToggleFavourite($id: ID!) {
          toggleFavourite(id: $id) {
            id
            title
            favourite
          }
        }
      `,
      { id: songIds.aurora.toHexString() },
    );

    expect(toggle.toggleFavourite).toMatchObject({
      id: songIds.aurora.toHexString(),
      favourite: true,
    });

    const favourites = await runOperation<{
      favouriteSongs: ApiSong[];
    }>(
      `
        query FavouriteSongs {
          favouriteSongs {
            id
            title
          }
        }
      `,
    );

    expect(favourites.favouriteSongs).toEqual([
      expect.objectContaining({ id: songIds.aurora.toHexString() }),
    ]);

    const createdPlaylist = await runOperation<{
      createPlaylist: ApiPlaylist;
    }>(
      `
        mutation CreatePlaylist($input: CreatePlaylistInput!) {
          createPlaylist(input: $input) {
            id
            name
            songIds
            createdAt
          }
        }
      `,
      {
        input: {
          name: "Focus Flow",
          songIds: [songIds.aurora.toHexString()],
        },
      },
    );

    const playlistId = createdPlaylist.createPlaylist.id;
    expect(createdPlaylist.createPlaylist.songIds).toEqual([
      songIds.aurora.toHexString(),
    ]);

    const updatedPlaylist = await runOperation<{
      addSongToPlaylist: ApiPlaylist;
    }>(
      `
        mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
          addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
            id
            name
            songIds
          }
        }
      `,
      {
        playlistId,
        songId: songIds.fjord.toHexString(),
      },
    );

    expect(updatedPlaylist.addSongToPlaylist.songIds).toEqual([
      songIds.aurora.toHexString(),
      songIds.fjord.toHexString(),
    ]);

    await db
      .collection("playlists")
      .updateOne({ id: playlistId }, { $push: { songIds: "bad-id" } });

    const playlist = await runOperation<{
      playlistByName: ApiPlaylist & { songs: ApiSong[] };
    }>(
      `
        query PlaylistByName($name: String!) {
          playlistByName(name: $name) {
            id
            name
            songIds
            songs {
              id
              title
            }
          }
        }
      `,
      { name: "Focus Flow" },
    );

    expect(playlist.playlistByName?.songs.map((song) => song.id)).toEqual([
      songIds.aurora.toHexString(),
      songIds.fjord.toHexString(),
    ]);

    const secondPlaylist = await runOperation<{
      createPlaylist: ApiPlaylist;
    }>(
      `
        mutation CreatePlaylist($input: CreatePlaylistInput!) {
          createPlaylist(input: $input) {
            id
            name
            songIds
            createdAt
          }
        }
      `,
      {
        input: {
          name: "Ambient Breaks",
          songIds: [songIds.midnight.toHexString()],
        },
      },
    );

    expect(secondPlaylist.createPlaylist.songIds).toEqual([
      songIds.midnight.toHexString(),
    ]);

    const playlistOverview = await runOperation<{
      playlists: ApiPlaylist[];
    }>(
      `
        query AllPlaylists {
          playlists {
            id
            name
            songIds
            createdAt
          }
        }
      `,
    );

    expect(playlistOverview.playlists.map((p) => p.name)).toEqual([
      "Ambient Breaks",
      "Focus Flow",
    ]);
  });

  // Covers negative mutation paths for missing songs and playlists
  it("rejects operations on missing resources with clear errors", async () => {
    const missingSongId = new ObjectId().toHexString();
    const missingPlaylistId = new ObjectId().toHexString();

    await expect(
      runOperation(
        `
          mutation ToggleFavourite($id: ID!) {
            toggleFavourite(id: $id) {
              id
            }
          }
        `,
        { id: missingSongId },
      ),
    ).rejects.toThrow("Song not found");

    await expect(
      runOperation(
        `
          mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
            addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
              id
            }
          }
        `,
        { playlistId: missingPlaylistId, songId: songIds.aurora.toHexString() },
      ),
    ).rejects.toThrow("Playlist not found after update");

    await expect(
      runOperation(
        `
          mutation LogPlay($songId: ID!, $duration: Int!) {
            logPlay(songId: $songId, durationSec: $duration)
          }
        `,
        { songId: missingSongId, duration: 180 },
      ),
    ).rejects.toThrow("Song not found");
  });

  // Covers searchSongs resolver including fuzzy matches and blank-query guard rails.
  it("searches songs and ignores blank queries", async () => {
    const results = await runOperation<{
      searchSongs: ApiSong[];
    }>(
      `
        query SearchSongs($query: String!) {
          searchSongs(query: $query) {
            id
            title
          }
        }
      `,
      { query: "Express" },
    );

    expect(results.searchSongs.map((song) => song.id)).toEqual([
      songIds.midnight.toHexString(),
    ]);

    const empty = await runOperation<{
      searchSongs: ApiSong[];
    }>(
      `
        query SearchSongs($query: String!) {
          searchSongs(query: $query) {
            id
          }
        }
      `,
      { query: "    " },
    );

    expect(empty.searchSongs).toEqual([]);
  });

  // Covers analytics resolvers: top song, top artists, hourly timeline, and monthly rollups
  it("aggregates playback analytics across queries", async () => {
    const midnightDurations = [180, 240, 120];
    const auroraDurations = [360];
    const fjordDurations = [60];

    for (const duration of midnightDurations) {
      await runOperation(
        `
          mutation LogPlay($songId: ID!, $duration: Int!) {
            logPlay(songId: $songId, durationSec: $duration)
          }
        `,
        { songId: songIds.midnight.toHexString(), duration },
      );
    }

    for (const duration of auroraDurations) {
      await runOperation(
        `
          mutation LogPlay($songId: ID!, $duration: Int!) {
            logPlay(songId: $songId, durationSec: $duration)
          }
        `,
        { songId: songIds.aurora.toHexString(), duration },
      );
    }

    for (const duration of fjordDurations) {
      await runOperation(
        `
          mutation LogPlay($songId: ID!, $duration: Int!) {
            logPlay(songId: $songId, durationSec: $duration)
          }
        `,
        { songId: songIds.fjord.toHexString(), duration },
      );
    }

    const totalThisHour =
      midnightDurations.reduce((sum, value) => sum + value, 0) +
      auroraDurations.reduce((sum, value) => sum + value, 0) +
      fjordDurations.reduce((sum, value) => sum + value, 0);

    const topSong = await runOperation<{
      topSongThisMonth: {
        id: string;
        title: string;
        totalListenSec: number;
      } | null;
    }>(
      `
        query TopSongThisMonth {
          topSongThisMonth {
            id
            title
            totalListenSec
          }
        }
      `,
    );

    expect(topSong.topSongThisMonth).toMatchObject({
      id: songIds.midnight.toHexString(),
      title: "Midnight Express",
      totalListenSec: midnightDurations.reduce((sum, value) => sum + value, 0),
    });

    const topArtists = await runOperation<{
      topArtistsThisMonth: { artist: string; totalListenSec: number; cover: string | null }[];
    }>(
      `
        query TopArtistsThisMonth {
          topArtistsThisMonth {
            artist
            totalListenSec
            cover
          }
        }
      `,
    );

    expect(topArtists.topArtistsThisMonth).toEqual([
      {
        artist: "Oslo Lines",
        totalListenSec: midnightDurations.reduce((sum, value) => sum + value, 0),
        cover: "https://example.com/midnight.jpg",
      },
      {
        artist: "Freya Sol",
        totalListenSec: auroraDurations[0],
        cover: "https://example.com/aurora.jpg",
      },
      {
        artist: "Mari Wave",
        totalListenSec: fjordDurations[0],
        cover: "https://example.com/fjord.jpg",
      },
    ]);

    const timeline = await runOperation<{
      listeningTimelineThisMonth: { time: string; totalListenSec: number }[];
    }>(
      `
        query ListeningTimelineThisMonth {
          listeningTimelineThisMonth {
            time
            totalListenSec
          }
        }
      `,
    );

    expect(timeline.listeningTimelineThisMonth.length).toBeGreaterThan(0);
    expect(
      timeline.listeningTimelineThisMonth.map((point) => point.totalListenSec),
    ).toContain(totalThisHour);

    const monthlyStats = await runOperation<{
      monthlyStats: {
        topSong: {
          title: string;
          artist: string;
          cover: string | null;
          playCount: number;
        } | null;
        topArtists: { artist: string; cover: string | null; playCount: number }[];
        listeningTimeline: { date: string; count: number }[];
      };
    }>(
      `
        query MonthlyStats {
          monthlyStats {
            topSong {
              title
              artist
              cover
              playCount
            }
            topArtists {
              artist
              cover
              playCount
            }
            listeningTimeline {
              date
              count
            }
          }
        }
      `,
    );

    expect(monthlyStats.monthlyStats.topSong).toMatchObject({
      title: "Midnight Express",
      artist: "Oslo Lines",
      cover: "https://example.com/midnight.jpg",
      playCount: Math.round(
        midnightDurations.reduce((sum, value) => sum + value, 0) / 60,
      ),
    });

    expect(monthlyStats.monthlyStats.topArtists).toEqual([
      {
        artist: "Oslo Lines",
        cover: "https://example.com/midnight.jpg",
        playCount: Math.round(
          midnightDurations.reduce((sum, value) => sum + value, 0) / 60,
        ),
      },
      {
        artist: "Freya Sol",
        cover: "https://example.com/aurora.jpg",
        playCount: Math.round(auroraDurations[0] / 60),
      },
      {
        artist: "Mari Wave",
        cover: "https://example.com/fjord.jpg",
        playCount: Math.round(fjordDurations[0] / 60),
      },
    ]);

    expect(monthlyStats.monthlyStats.listeningTimeline.length).toBeGreaterThan(0);
    expect(
      monthlyStats.monthlyStats.listeningTimeline.map((point) => point.count),
    ).toContain(Math.round(totalThisHour / 60));
  });

  describe("Query.songFacets", () => {
    // Happy Path
    describe("Happy Path", () => {
      it("returns top 5 artists by default", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!) {
              songFacets(type: $type) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists" },
        );

        expect(result.songFacets.artists.length).toBeLessThanOrEqual(5);
        expect(result.songFacets.genres).toHaveLength(0);
        expect(result.songFacets.artists.every(a => a.value && typeof a.count === 'number')).toBe(true);
      });

      it("returns top 5 genres by default", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!) {
              songFacets(type: $type) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "genres" },
        );

        expect(result.songFacets.genres.length).toBeLessThanOrEqual(5);
        expect(result.songFacets.artists).toHaveLength(0);
        expect(result.songFacets.genres.every(g => g.value && typeof g.count === 'number')).toBe(true);
      });

      it("filters artists by search query", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $search: String) {
              songFacets(type: $type, search: $search) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", search: "Freya" },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
        expect(result.songFacets.artists.some(a => a.value.includes("Freya"))).toBe(true);
      });

      it("filters artists by artistNameSearch", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Test Song",
            artist: "David Guetta",
            album: "Test Album",
            duration: "03:00",
            genre: "Electronic",
            cover: "https://example.com/test.jpg",
            year: 2024,
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
        ]);

        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $artistNameSearch: String) {
              songFacets(type: $type, artistNameSearch: $artistNameSearch) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", artistNameSearch: "David" },
        );

        expect(result.songFacets.artists.length).toBeLessThanOrEqual(5);
        expect(result.songFacets.artists.every(a => a.value.toLowerCase().includes("david"))).toBe(true);
      });

      it("returns all artists sorted alphabetically when limit > 20", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Song A",
            artist: "Artist A",
            album: "Album A",
            duration: "03:00",
            genre: "Pop",
            cover: "https://example.com/a.jpg",
            year: 2024,
            favourite: false,
            audioUrl: "https://example.com/a.mp3",
          },
          {
            _id: new ObjectId(),
            title: "Song Z",
            artist: "Artist Z",
            album: "Album Z",
            duration: "03:00",
            genre: "Rock",
            cover: "https://example.com/z.jpg",
            year: 2024,
            favourite: false,
            audioUrl: "https://example.com/z.mp3",
          },
        ]);

        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $limit: Int) {
              songFacets(type: $type, limit: $limit) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", limit: 200 },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
        const artistNames = result.songFacets.artists.map(a => a.value);
        const sortedNames = [...artistNames].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
        expect(artistNames).toEqual(sortedNames);
      });

      it("filters artists by selected genres", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $genres: [String!]) {
              songFacets(type: $type, genres: $genres) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", genres: ["Pop"] },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
        expect(result.songFacets.artists.some(a => a.value === "Freya Sol")).toBe(true);
      });

      it("filters genres by selected artists", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $artists: [String!]) {
              songFacets(type: $type, artists: $artists) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "genres", artists: ["Freya Sol"] },
        );

        expect(result.songFacets.genres.length).toBeGreaterThan(0);
        expect(result.songFacets.genres.some(g => g.value === "Pop")).toBe(true);
      });
    });

    // Sad Path
    describe("Sad Path", () => {
      it("returns empty arrays when database is empty", async () => {
        await songsCollection.deleteMany({});

        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!) {
              songFacets(type: $type) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists" },
        );

        expect(result.songFacets.artists).toHaveLength(0);
        expect(result.songFacets.genres).toHaveLength(0);
      });

      it("returns empty arrays when no artists match search", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $search: String) {
              songFacets(type: $type, search: $search) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", search: "NonExistentArtist12345" },
        );

        expect(result.songFacets.artists).toHaveLength(0);
      });

      it("returns empty arrays when artistNameSearch matches nothing", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $artistNameSearch: String) {
              songFacets(type: $type, artistNameSearch: $artistNameSearch) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", artistNameSearch: "XYZ123Nonexistent" },
        );

        expect(result.songFacets.artists).toHaveLength(0);
      });
    });

    // Edge Cases
    describe("Edge Cases", () => {
      it("handles empty search string", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $search: String) {
              songFacets(type: $type, search: $search) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", search: "" },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
      });

      it("handles whitespace-only search string", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $search: String) {
              songFacets(type: $type, search: $search) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", search: "   " },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
      });

      it("performs case-insensitive artistNameSearch", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Test Song",
            artist: "Ed Sheeran",
            album: "Test Album",
            duration: "03:00",
            genre: "Pop",
            cover: "https://example.com/test.jpg",
            year: 2024,
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
        ]);

        const resultLower = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $artistNameSearch: String) {
              songFacets(type: $type, artistNameSearch: $artistNameSearch) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", artistNameSearch: "ed" },
        );

        const resultUpper = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $artistNameSearch: String) {
              songFacets(type: $type, artistNameSearch: $artistNameSearch) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", artistNameSearch: "ED" },
        );

        expect(resultLower.songFacets.artists.length).toBe(resultUpper.songFacets.artists.length);
        expect(resultLower.songFacets.artists.some(a => a.value === "Ed Sheeran")).toBe(true);
      });

      it("handles limit of 0", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $limit: Int) {
              songFacets(type: $type, limit: $limit) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", limit: 0 },
        );

        expect(result.songFacets.artists.length).toBe(0);
      });

      it("handles multiple selected genres", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $genres: [String!]) {
              songFacets(type: $type, genres: $genres) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", genres: ["Pop", "Electronic"] },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
        expect(result.songFacets.artists.some(a => a.value === "Freya Sol")).toBe(true);
        expect(result.songFacets.artists.some(a => a.value === "Oslo Lines")).toBe(true);
      });

      it("combines search, year, and genre filters", async () => {
        const result = await runOperation<{
          songFacets: {
            artists: { value: string; count: number }[];
            genres: { value: string; count: number }[];
          };
        }>(
          `
            query SongFacets($type: String!, $search: String, $year: Int, $genres: [String!]) {
              songFacets(type: $type, search: $search, year: $year, genres: $genres) {
                artists { value count }
                genres { value count }
              }
            }
          `,
          { type: "artists", search: "Freya", year: 2024, genres: ["Pop"] },
        );

        expect(result.songFacets.artists.length).toBeGreaterThan(0);
        expect(result.songFacets.artists.every(a => a.value.includes("Freya"))).toBe(true);
      });
    });
  });

  describe("Query.songs Edge Cases", () => {
    it("handles negative offset gracefully", async () => {
      const result = await runOperation<{
        songs: {
          totalCount: number;
          songs: ApiSong[];
        };
      }>(
        `
          query Songs($first: Int, $offset: Int) {
            songs(first: $first, offset: $offset) {
              totalCount
              songs {
                id
                title
              }
            }
          }
        `,
        { first: 5, offset: -1 },
      );

      expect(result.songs.totalCount).toBeGreaterThan(0);
      expect(result.songs.songs.length).toBeGreaterThanOrEqual(0);
    });

    it("handles zero first parameter (returns all when first=0)", async () => {
      const result = await runOperation<{
        songs: {
          totalCount: number;
          songs: ApiSong[];
        };
      }>(
        `
          query Songs($first: Int) {
            songs(first: $first) {
              totalCount
              songs {
                id
              }
            }
          }
        `,
        { first: 0 },
      );

      // When first=0, no limit is applied, so all songs are returned
      expect(result.songs.totalCount).toBeGreaterThan(0);
      expect(result.songs.songs.length).toBe(result.songs.totalCount);
    });

    it("handles empty filter arrays", async () => {
      const result = await runOperation<{
        songs: {
          totalCount: number;
          songs: ApiSong[];
        };
      }>(
        `
          query Songs($filter: FilterInput) {
            songs(filter: $filter) {
              totalCount
              songs {
                id
                title
              }
            }
          }
        `,
        { filter: { artists: [], genres: [] } },
      );

      expect(result.songs.totalCount).toBeGreaterThan(0);
    });

    it("handles very large offset", async () => {
      const result = await runOperation<{
        songs: {
          totalCount: number;
          songs: ApiSong[];
        };
      }>(
        `
          query Songs($first: Int, $offset: Int) {
            songs(first: $first, offset: $offset) {
              totalCount
              songs {
                id
              }
            }
          }
        `,
        { first: 10, offset: 10000 },
      );

      expect(result.songs.totalCount).toBeGreaterThan(0);
      expect(result.songs.songs).toHaveLength(0);
    });
  });

  describe("SelectedSongWindow flows", () => {
    it("toggles favourites and adds songs to playlists end-to-end", async () => {
      const auroraId = songIds.aurora.toHexString();

      const favouriteResult = await runOperation<{
        toggleFavourite: ApiSong;
      }>(
        `
          mutation ToggleFavourite($id: ID!) {
            toggleFavourite(id: $id) {
              id
              favourite
            }
          }
        `,
        { id: auroraId },
      );

      expect(favouriteResult.toggleFavourite).toMatchObject({
        id: auroraId,
        favourite: true,
      });

      const playlistResult = await runOperation<{
        createPlaylist: ApiPlaylist;
      }>(
        `
          mutation CreatePlaylist($input: CreatePlaylistInput!) {
            createPlaylist(input: $input) {
              id
              name
            }
          }
        `,
        { input: { name: "Late Night Flow" } },
      );

      const playlistId = playlistResult.createPlaylist.id;

      const addFirst = await runOperation<{
        addSongToPlaylist: ApiPlaylist;
      }>(
        `
          mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
            addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
              id
              songIds
            }
          }
        `,
        { playlistId, songId: auroraId },
      );

      expect(addFirst.addSongToPlaylist.songIds).toEqual([auroraId]);

      const addDuplicate = await runOperation<{
        addSongToPlaylist: ApiPlaylist;
      }>(
        `
          mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
            addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
              id
              songIds
            }
          }
        `,
        { playlistId, songId: auroraId },
      );

      expect(addDuplicate.addSongToPlaylist.songIds).toEqual([auroraId]);

      const playlists = await runOperation<{
        playlists: Array<ApiPlaylist & { songs: ApiSong[] }>;
      }>(
        `
          query Playlists {
            playlists {
              id
              name
              songIds
              songs {
                id
                title
                favourite
              }
            }
          }
        `,
      );

      const playlist = playlists.playlists.find((p) => p.id === playlistId);
      expect(playlist).toBeDefined();
      expect(playlist?.songIds).toEqual([auroraId]);
      expect(playlist?.songs).toEqual([
        expect.objectContaining({
          id: auroraId,
          title: "Aurora Skies",
          favourite: true,
        }),
      ]);
    });

    it("surfaces meaningful GraphQL errors for invalid song or playlist IDs", async () => {
      const invalidSongId = new ObjectId().toHexString();

      const favouriteResponse = await executeRawOperation<{
        toggleFavourite: ApiSong;
      }>(
        `
          mutation ToggleFavourite($id: ID!) {
            toggleFavourite(id: $id) {
              id
            }
          }
        `,
        { id: invalidSongId },
      );

      if (favouriteResponse.body.kind !== "single") {
        throw new Error("Expected single GraphQL response for toggleFavourite");
      }
      const favouriteError = favouriteResponse.body.singleResult.errors?.[0];
      expect(favouriteError?.message).toBe("Song not found");
      expect(favouriteResponse.body.singleResult.data).toBeNull();

      const invalidPlaylistId = new ObjectId().toHexString();
      const playlistResponse = await executeRawOperation<{
        addSongToPlaylist: ApiPlaylist;
      }>(
        `
          mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
            addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
              id
            }
          }
        `,
        {
          playlistId: invalidPlaylistId,
          songId: songIds.aurora.toHexString(),
        },
      );

      if (playlistResponse.body.kind !== "single") {
        throw new Error("Expected single GraphQL response for addSongToPlaylist");
      }
      const playlistError = playlistResponse.body.singleResult.errors?.[0];
      expect(playlistError?.message).toBe("Playlist not found after update");
      expect(playlistResponse.body.singleResult.data).toBeNull();
      expect(await db.collection("playlists").countDocuments()).toBe(0);
    });
  });
});
