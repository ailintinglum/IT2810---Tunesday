import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db, type Collection, ObjectId } from "mongodb";
import { resolvers, type Context, type DbSong } from "../src/resolvers";

/**
 * Resolver tests cover the core GraphQL logic in isolation against
 * a real MongoDB instance using an in-memory server for speed and isolation.
 * Snapshot tests ensure response shapes remain stable over time.
 */

const songIds = {
  aurora: new ObjectId("65b0c0a0a0a0a0a0a0a0a0a1"),
  midnight: new ObjectId("65b0c0a0a0a0a0a0a0a0a0a2"),
  fjord: new ObjectId("65b0c0a0a0a0a0a0a0a0a0a3"),
};

// Seed playlist containing a few distinct artists/genres for targeted assertions.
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

describe("resolvers", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let songsCollection: Collection<DbSong>;

  const getContext = (): Context => ({
    db,
    songsCollection,
  });

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();

    db = client.db("tunesday-resolvers-test");
    songsCollection = db.collection<DbSong>("songs");
    await songsCollection.createIndex({
      title: "text",
      artist: "text",
      album: "text",
      genre: "text",
    });
  });

  afterAll(async () => {
    await client.close();
    await mongo.stop();
  });

  beforeEach(async () => {
    await Promise.all([
      songsCollection.deleteMany({}),
      db.collection("playlists").deleteMany({}),
      db.collection("stats").deleteMany({}),
    ]);
    await songsCollection.insertMany(baseSongs);
  });

  describe("Snapshot Tests", () => {
    it("matches snapshot for resolver structure", () => {
      // Snapshot the resolver structure to catch any API changes
      const resolverStructure = {
        queries: Object.keys(resolvers.Query),
        mutations: Object.keys(resolvers.Mutation),
      };
      expect(resolverStructure).toMatchSnapshot();
    });

    it("matches snapshot for songs query response structure", async () => {
      const result = await resolvers.Query.songs(
        null,
        { first: 2, offset: 0 },
        getContext(),
      );

      // Create a snapshot-friendly version without dynamic IDs
      const snapshotResult = {
        totalCount: result.totalCount,
        songs: result.songs.map((song) => ({
          ...song,
          id: "[ObjectId]", // Replace dynamic ID for stable snapshots
        })),
        filters: result.filters,
      };

      expect(snapshotResult).toMatchSnapshot();
    });

    it("matches snapshot for empty filters response", async () => {
      await songsCollection.deleteMany({});

      const result = await resolvers.Query.songs(
        null,
        {},
        getContext(),
      );

      expect({
        totalCount: result.totalCount,
        songs: result.songs,
        filters: result.filters,
      }).toMatchSnapshot();
    });

    it("matches snapshot for monthly stats with no data", async () => {
      const stats = await resolvers.Query.monthlyStats(null, {}, getContext());
      
      expect({
        topSong: stats.topSong,
        topArtists: stats.topArtists,
        listeningTimelineLength: stats.listeningTimeline.length,
      }).toMatchSnapshot();
    });
  });

  describe("Query.songs", () => {
    // Offset beyond total should yield an empty slice while keeping count intact
    it("returns empty array when offset exceeds total", async () => {
      const result = await resolvers.Query.songs(
        null,
        { first: 5, offset: 10 },
        getContext(),
      );

      expect(result.totalCount).toBe(baseSongs.length);
      expect(result.songs).toHaveLength(0);
    });

    // Combined search term and genre filters resolve the specific matching track
    it("applies search and genre filtering together", async () => {
      const result = await resolvers.Query.songs(
        null,
        {
          filter: { search: "Express", genre: "Electronic" },
        },
        getContext(),
      );

      expect(result.totalCount).toBe(1);
      expect(result.songs[0]?.id).toBe(songIds.midnight.toHexString());
    });

    it("returns aggregated artist and genre facets for a search term", async () => {
      const extraSongs: DbSong[] = [
        {
          _id: new ObjectId(),
          title: "The Northern Lights",
          artist: "Freya Sol",
          album: "Arctic Tales",
          duration: "03:10",
          genre: "Pop",
          cover: "https://example.com/extra1.jpg",
          year: 2024,
          audioUrl: "https://example.com/audio/extra1.mp3",
        },
        {
          _id: new ObjectId(),
          title: "The Solstice",
          artist: "Freya Sol",
          album: "Arctic Tales",
          duration: "02:58",
          genre: "Ambient",
          cover: "https://example.com/extra2.jpg",
          year: 2024,
          audioUrl: "https://example.com/audio/extra2.mp3",
        },
        {
          _id: new ObjectId(),
          title: "The Midnight Runner",
          artist: "Oslo Lines",
          album: "Rails II",
          duration: "04:05",
          genre: "Electronic",
          cover: "https://example.com/extra3.jpg",
          year: 2023,
          audioUrl: "https://example.com/audio/extra3.mp3",
        },
        {
          _id: new ObjectId(),
          title: "The Fjord Whisper",
          artist: "Mari Wave",
          album: "Tidal Echoes",
          duration: "04:48",
          genre: "Ambient",
          cover: "https://example.com/extra4.jpg",
          year: 2022,
          audioUrl: "https://example.com/audio/extra4.mp3",
        },
      ];

      await songsCollection.insertMany(extraSongs);

      const result = await resolvers.Query.songs(
        null,
        { filter: { search: "The" } },
        getContext(),
      );

      expect(result.totalCount).toBe(4);
      expect(result.filters.artists).toMatchObject([
        { value: "Freya Sol", count: 2 },
        { value: "Mari Wave", count: 1 },
        { value: "Oslo Lines", count: 1 },
      ]);
      expect(result.filters.genres).toMatchObject([
        { value: "Ambient", count: 2 },
        { value: "Electronic", count: 1 },
        { value: "Pop", count: 1 },
      ]);
    });
  });

  describe("Query.playlistByName", () => {
    // Missing playlists report null rather than throwing
    it("returns null when playlist is not found", async () => {
      const playlist = await resolvers.Query.playlistByName(
        null,
        { name: "Missing" },
        getContext(),
      );

      expect(playlist).toBeNull();
    });
  });

  describe("Mutation.toggleFavourite", () => {
    // Mutating a non-existent song surfaces the resolver error
    it("throws when toggling a non-existing song", async () => {
      await expect(
        resolvers.Mutation.toggleFavourite(
          null,
          { id: new ObjectId().toHexString() },
          getContext(),
        ),
      ).rejects.toThrow("Song not found");
    });
  });

  describe("Mutation.addSongToPlaylist", () => {
    // Add to playlist fails cleanly if the playlist is missing
    it("throws when playlist does not exist", async () => {
      await expect(
        resolvers.Mutation.addSongToPlaylist(
          null,
          { playlistId: new ObjectId().toHexString(), songId: songIds.aurora.toHexString() },
          getContext(),
        ),
      ).rejects.toThrow("Playlist not found after update");
    });
  });

  describe("Mutation.logPlay", () => {
    // Log play must reject unknown song IDs
    it("fails if song cannot be located", async () => {
      await expect(
        resolvers.Mutation.logPlay(
          null,
          { songId: new ObjectId().toHexString(), durationSec: 120 },
          getContext(),
        ),
      ).rejects.toThrow("Song not found");
    });

    // Successful log play writes a stats document for later aggregation
    it("records stats documents for valid songs", async () => {
      const ctx = getContext();

      const ok = await resolvers.Mutation.logPlay(
        null,
        { songId: songIds.aurora.toHexString(), durationSec: 90 },
        ctx,
      );

      expect(ok).toBe(true);
      const statsCollection = db.collection("stats");
      const entry = await statsCollection.findOne({ songId: songIds.aurora.toHexString() });
      expect(entry).not.toBeNull();
    });
  });

  describe("Query.monthlyStats", () => {
    // With no stats data, each aggregate should be empty/null.
    it("returns empty aggregates when there is no listening data", async () => {
      const stats = await resolvers.Query.monthlyStats(null, {}, getContext());
      expect(stats.topSong).toBeNull();
      expect(stats.topArtists).toHaveLength(0);
      expect(stats.listeningTimeline).toHaveLength(0);
    });

    // Sample stats populate top song/audio timeline with non-negative counts
    it("aggregates top song and artists when stats exist", async () => {
      const playsCol = db.collection("stats");
      await playsCol.insertMany([
        {
          songId: songIds.aurora.toHexString(),
          artist: "Freya Sol",
          durationSec: 120,
          startedAt: new Date().toISOString(),
        },
        {
          songId: songIds.midnight.toHexString(),
          artist: "Oslo Lines",
          durationSec: 360,
          startedAt: new Date().toISOString(),
        },
      ]);

      const stats = await resolvers.Query.monthlyStats(null, {}, getContext());

      expect(stats.topSong?.title).toBe("Midnight Express");
      const artists = stats.topArtists.map((a) => a.artist);
      expect(artists).toContain("Oslo Lines");
      expect(artists).toContain("Freya Sol");
      expect(
        stats.listeningTimeline.every((point) => Number.isFinite(point.count) && point.count >= 0),
      ).toBe(true);
    });
  });
});
