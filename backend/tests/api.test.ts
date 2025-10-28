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

// This test file is a full end-to-end test of the public GraphQL API.
// Pre-generated ObjectIds we will reuse for deterministic assertions.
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

  // This simulates a client making a query/mutation.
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

    // If the GraphQL operation had any resolver errors, fail loudly here so the test doesn't silently pass with partial data.
    if (singleResult.errors?.length) {
      throw new Error(singleResult.errors.map((e) => e.message).join("\n"));
    }

    if (!singleResult.data) {
      throw new Error("GraphQL response did not contain data");
    }

    return singleResult.data;
  }

  // reset DB state before each test run.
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

    // 5. Spin up a real ApolloServer using our schema + resolvers.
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

  // Query.songs with pagination / filtering / sorting
  it("returns paginated and sorted songs with filter applied", async () => {
    const data = await runOperation<{
      songs: { songs: ApiSong[]; totalCount: number };
    }>(
      `
        query Songs($first: Int, $offset: Int, $filter: FilterInput, $sort: SortInput) {
          songs(first: $first, offset: $offset, filter: $filter, sort: $sort) {
            totalCount
            songs {
              id
              title
              artist
              genre
              year
            }
          }
        }
      `,
      {
        first: 2,
        offset: 0,
        filter: { search: "Aurora", genre: "Pop" },
        sort: { field: "TITLE", order: "DESC" },
      },
    );

    // We expect exactly one match: Aurora Skies (Pop).
    expect(data.songs.totalCount).toBe(1);
    expect(data.songs.songs).toHaveLength(1);
    expect(data.songs.songs[0]).toMatchObject({
      id: songIds.aurora.toHexString(),
      title: "Aurora Skies",
      artist: "Freya Sol",
      genre: "Pop",
      year: 2024,
    });
  });

  // Playlist + favourites round trip (mutations + follow-up queries reflect the updates)
  it("allows managing favourites and playlists through the API", async () => {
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

    // After toggling, Aurora Skies should now be favourite: true
    expect(toggle.toggleFavourite).toMatchObject({
      id: songIds.aurora.toHexString(),
      favourite: true,
    });

    // Query favouriteSongs should now return Aurora.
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

    // Create a playlist containing Aurora.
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

    // Add another song to that same playlist.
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

    // After update, the playlist should contain BOTH aurora + fjord.
    expect(updatedPlaylist.addSongToPlaylist.songIds).toEqual([
      songIds.aurora.toHexString(),
      songIds.fjord.toHexString(),
    ]);

    // Fetch playlistByName and confirm songs are returned in the correct order.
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

    expect(playlist.playlistByName?.songIds).toEqual([
      songIds.aurora.toHexString(),
      songIds.fjord.toHexString(),
    ]);

    // playlistByName.songs should be resolved via Playlist.songs resolver,
    // keeping the same order as songIds.
    expect(playlist.playlistByName?.songs.map((s) => s.id)).toEqual([
      songIds.aurora.toHexString(),
      songIds.fjord.toHexString(),
    ]);
  });

  // Error handling for invalid IDs in mutations
  it("rejects operations on missing entities with clear errors", async () => {
    await expect(
      runOperation(
        `
          mutation ToggleFavourite($id: ID!) {
            toggleFavourite(id: $id) {
              id
            }
          }
        `,
        { id: new ObjectId().toHexString() },
      ),
    ).rejects.toThrow("Song not found");

    // addSongToPlaylist with a non-existent playlist should throw "Playlist not found after update".
    await expect(
      runOperation(
        `
          mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
            addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
              id
            }
          }
        `,
        { playlistId: new ObjectId().toHexString(), songId: songIds.aurora.toHexString() },
      ),
    ).rejects.toThrow("Playlist not found after update");
  });

  // 4. Queries should "fail gracefully" when nothing matches
  it("returns empty search and null playlist lookups when nothing matches", async () => {
    const search = await runOperation<{
      searchSongs: ApiSong[];
    }>(
      `
        query SearchSongs($query: String!) {
          searchSongs(query: $query) {
            id
          }
        }
      `,
      { query: "nonexistent track" },
    );

    expect(search.searchSongs).toHaveLength(0);

    const playlist = await runOperation<{
      playlistByName: ApiPlaylist | null;
    }>(
      `
        query PlaylistByName($name: String!) {
          playlistByName(name: $name) {
            id
          }
        }
      `,
      { name: "Unknown Playlist" },
    );

    expect(playlist.playlistByName).toBeNull();
  });

  // 5. Stats flow: log plays for some songs, ask for topSongThisMonth, ask for monthlyStats
  it("aggregates listening statistics for the current month", async () => {
    // We'll simulate listening to "Midnight Express" multiple times
    const playDurations = [180, 240, 120];

    for (const duration of playDurations) {
      await runOperation<{
        logPlay: boolean;
      }>(
        `
          mutation LogPlay($songId: ID!, $duration: Int!) {
            logPlay(songId: $songId, durationSec: $duration)
          }
        `,
        { songId: songIds.midnight.toHexString(), duration },
      );
    }

    await runOperation<{
      logPlay: boolean;
    }>(
      `
        mutation LogPlay($songId: ID!, $duration: Int!) {
          logPlay(songId: $songId, durationSec: $duration)
        }
      `,
      { songId: songIds.aurora.toHexString(), duration: 360 },
    );

    // Ask the server which song was "top" this month in terms of total listening seconds.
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

    // We expect "Midnight Express" to win because we listened to it 540s total vs Aurora's 360s.
    expect(topSong.topSongThisMonth).toMatchObject({
      id: songIds.midnight.toHexString(),
      title: "Midnight Express",
      totalListenSec: playDurations.reduce((sum, value) => sum + value, 0),
    });

    // Now ask monthlyStats: topSong (with minutes), topArtists, listeningTimeline grouped by time bucket
    const monthlyStats = await runOperation<{
      monthlyStats: {
        topSong: {
          title: string;
          artist: string;
          playCount: number; // minutes listened
        } | null;
        topArtists: { artist: string; playCount: number }[];
        listeningTimeline: { date: string; count: number }[];
      };
    }>(
      `
        query MonthlyStats {
          monthlyStats {
            topSong {
              title
              artist
              playCount
            }
            topArtists {
              artist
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
      playCount: Math.round(playDurations.reduce((sum, value) => sum + value, 0) / 60),
    });

    // topArtists should include both artists we listened to.
    const artistNames = monthlyStats.monthlyStats.topArtists.map((artist) => artist.artist);
    expect(artistNames).toContain("Oslo Lines");
    expect(artistNames).toContain("Freya Sol");

    // Timeline should not be empty and should only contain valid non-negative counts.
    expect(monthlyStats.monthlyStats.listeningTimeline.length).toBeGreaterThan(0);
    expect(
      monthlyStats.monthlyStats.listeningTimeline.every((point) => point.count >= 0),
    ).toBe(true);
  });
});
