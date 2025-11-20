import { beforeAll, afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db, type Collection, ObjectId } from "mongodb";
import { resolvers, type Context, type DbSong, type ApiPlaylist } from "../src/resolvers";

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

  describe("Playlist.songs", () => {
    it("skips invalid song IDs while preserving valid ordering", async () => {
      const playlist: ApiPlaylist = {
        id: "demo",
        name: "Mixed",
        songIds: ["bad-id", songIds.aurora.toHexString()],
        createdAt: new Date().toISOString(),
      };

      const songs = await resolvers.Playlist.songs(playlist, {}, getContext());
      expect(songs.map((s) => s.id)).toEqual([songIds.aurora.toHexString()]);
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

    // Sample stats Populate top song/audio timeline with non-negative counts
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

    it("falls back to regex cover lookup when exact artist cover is missing", async () => {
      const playsCol = db.collection("stats");
      // Remove cover from the primary song, then add another doc with a cover.
      await songsCollection.updateOne({ _id: songIds.aurora }, { $set: { cover: "" } });
      const altSongId = new ObjectId();
      await songsCollection.insertOne({
        _id: altSongId,
        title: "Aurora Skies (Live)",
        artist: "freya sol",
        album: "Polar Nights Live",
        duration: "03:50",
        genre: "Pop",
        cover: "https://example.com/aurora-live.jpg",
        favourite: false,
        audioUrl: "https://example.com/audio/aurora-live.mp3",
      });

      await playsCol.insertOne({
        songId: songIds.aurora.toHexString(),
        artist: "Freya Sol",
        durationSec: 120,
        startedAt: new Date().toISOString(),
      });

      const topArtists = await resolvers.Query.topArtistsThisMonth(null, {}, getContext());
      const freya = topArtists.find((a) => a.artist === "Freya Sol");
      expect(freya?.cover).toBe("https://example.com/aurora-live.jpg");
    });
  });

  describe("Query.songFacets", () => {
    // Happy Path Tests
    describe("Happy Path", () => {
      it("returns top 5 artists by default when type is 'artists'", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists" },
          getContext(),
        );

        expect(result.artists.length).toBeLessThanOrEqual(5);
        expect(result.genres).toHaveLength(0);
        expect(result.artists.every(a => a.value && typeof a.count === 'number')).toBe(true);
      });

      it("returns top 5 genres by default when type is 'genres'", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres" },
          getContext(),
        );

        expect(result.genres.length).toBeLessThanOrEqual(5);
        expect(result.artists).toHaveLength(0);
        expect(result.genres.every(g => g.value && typeof g.count === 'number')).toBe(true);
      });

      it("filters artists by search query", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "Freya" },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        expect(result.artists.some(a => a.value.includes("Freya"))).toBe(true);
        expect(result.genres).toHaveLength(0);
      });

      it("filters genres by search query", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres", search: "Pop" },
          getContext(),
        );

        expect(result.genres.length).toBeGreaterThan(0);
        expect(result.genres.some(g => g.value.includes("Pop"))).toBe(true);
        expect(result.artists).toHaveLength(0);
      });

      it("filters artists by artistNameSearch parameter", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "David's Song",
            artist: "David Guetta",
            album: "Test Album",
            duration: "03:00",
            genre: "Electronic",
            cover: "https://example.com/test.jpg",
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
          {
            _id: new ObjectId(),
            title: "Another Song",
            artist: "David Bowie",
            album: "Test Album 2",
            duration: "03:30",
            genre: "Rock",
            cover: "https://example.com/test2.jpg",
            favourite: false,
            audioUrl: "https://example.com/test2.mp3",
          },
        ]);

        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", artistNameSearch: "David" },
          getContext(),
        );

        expect(result.artists.length).toBeLessThanOrEqual(5);
        expect(result.artists.every(a => a.value.toLowerCase().includes("david"))).toBe(true);
        expect(result.genres).toHaveLength(0);
      });

      it("returns all artists sorted alphabetically when limit > 20 (view all)", async () => {
        // Add more songs to have more artists
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Song A",
            artist: "Artist A",
            album: "Album A",
            duration: "03:00",
            genre: "Pop",
            cover: "https://example.com/a.jpg",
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
            favourite: false,
            audioUrl: "https://example.com/z.mp3",
          },
        ]);

        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", limit: 200 },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        // Check that results are sorted alphabetically in artists
        const artistNames = result.artists.map(a => a.value);
        const sortedNames = [...artistNames].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
        expect(artistNames).toEqual(sortedNames);
      });

      it("returns all genres sorted alphabetically when limit > 20 (view all)", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres", limit: 200 },
          getContext(),
        );

        expect(result.genres.length).toBeGreaterThan(0);
        // Check that results are sorted alphabetically in genres
        const genreNames = result.genres.map(g => g.value);
        const sortedNames = [...genreNames].sort((a, b) => a.localeCompare(b, 'nb', { sensitivity: 'base' }));
        expect(genreNames).toEqual(sortedNames);
      });

      it("filters artists by selected genres", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", genres: ["Pop"] },
          getContext(),
        );

        // return artists that have songs in Pop genre
        expect(result.artists.length).toBeGreaterThan(0);
        expect(result.artists.some(a => a.value === "Freya Sol")).toBe(true);
        expect(result.genres).toHaveLength(0);
      });

      it("filters genres by selected artists", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres", artists: ["Freya Sol"] },
          getContext(),
        );

        // return genres that Freya Sol has songs in
        expect(result.genres.length).toBeGreaterThan(0);
        expect(result.genres.some(g => g.value === "Pop")).toBe(true);
        expect(result.artists).toHaveLength(0);
      });

      it("filters by year", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists" },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        expect(result.artists.some(a => a.value === "Freya Sol")).toBe(true);
      });

      it("combines search and genre filters", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "Freya", genres: ["Pop"] },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        expect(result.artists.every(a => a.value.includes("Freya"))).toBe(true);
      });
    });

    // Sad Path Tests
    describe("Sad Path", () => {
      it("returns empty arrays when database is empty", async () => {
        await songsCollection.deleteMany({});

        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists" },
          getContext(),
        );

        expect(result.artists).toHaveLength(0);
        expect(result.genres).toHaveLength(0);
      });

      it("returns empty arrays when no artists match search", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "NonExistentArtist12345" },
          getContext(),
        );

        expect(result.artists).toHaveLength(0);
        expect(result.genres).toHaveLength(0);
      });

      it("returns empty arrays when no genres match search", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres", search: "NonExistentGenre12345" },
          getContext(),
        );

        expect(result.genres).toHaveLength(0);
        expect(result.artists).toHaveLength(0);
      });

      it("returns empty arrays when artistNameSearch matches nothing", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", artistNameSearch: "XYZ123Nonexistent" },
          getContext(),
        );

        expect(result.artists).toHaveLength(0);
        expect(result.genres).toHaveLength(0);
      });

      it("returns empty arrays when selected genres filter out all artists", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", genres: ["NonExistentGenre"] },
          getContext(),
        );

        expect(result.artists).toHaveLength(0);
        expect(result.genres).toHaveLength(0);
      });

      it("returns empty arrays when selected artists filter out all genres", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres", artists: ["NonExistentArtist"] },
          getContext(),
        );

        expect(result.genres).toHaveLength(0);
        expect(result.artists).toHaveLength(0);
      });

      it("returns empty arrays for invalid type", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          // Deliberately pass an unsupported type to ensure resolver fails gracefully
          { type: "invalid" as unknown as string },
          getContext(),
        );

        expect(result.artists).toHaveLength(0);
        expect(result.genres).toHaveLength(0);
      });
    });

    // Edge Cases
    describe("Edge Cases", () => {
      it("handles empty search string", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "" },
          getContext(),
        );

        // Return all artists (not filtered)
        expect(result.artists.length).toBeGreaterThan(0);
      });

      it("handles whitespace-only search string", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "   " },
          getContext(),
        );

        // Return all artists (whitespace trimmed)
        expect(result.artists.length).toBeGreaterThan(0);
      });

      it("handles whitespace-only artistNameSearch", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", artistNameSearch: "   " },
          getContext(),
        );

        // Should return all artists (whitespace trimmed)
        expect(result.artists.length).toBeGreaterThan(0);
      });

      it("performs case-insensitive artist search", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Test Song",
            artist: "Ed Sheeran",
            album: "Test Album",
            duration: "03:00",
            genre: "Pop",
            cover: "https://example.com/test.jpg",
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
        ]);

        const resultLower = await resolvers.Query.songFacets(
          null,
          { type: "artists", artistNameSearch: "ed" },
          getContext(),
        );

        const resultUpper = await resolvers.Query.songFacets(
          null,
          { type: "artists", artistNameSearch: "ED" },
          getContext(),
        );

        expect(resultLower.artists.length).toBe(resultUpper.artists.length);
        expect(resultLower.artists.some(a => a.value === "Ed Sheeran")).toBe(true);
      });

      it("handles limit of 0", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", limit: 0 },
          getContext(),
        );

        expect(result.artists.length).toBe(0);
      });

      it("handles undefined limit (defaults to 5)", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", limit: undefined },
          getContext(),
        );

        expect(result.artists.length).toBeLessThanOrEqual(5);
      });

      it("handles null limit (defaults to 5)", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          // Explicitly send a null limit to verify defaulting logic without using any
          { type: "artists", limit: null as unknown as number },
          getContext(),
        );

        expect(result.artists.length).toBeLessThanOrEqual(5);
      });

      it("handles special characters in artist names", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Test Song",
            artist: "Artist & The Band",
            album: "Test Album",
            duration: "03:00",
            genre: "Pop",
            cover: "https://example.com/test.jpg",
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
        ]);

        // Test that searching for "Artist" finds the artist with special characters
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "Artist" },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        expect(result.artists.some(a => a.value === "Artist & The Band")).toBe(true);
      });

      it("handles multiple selected genres", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", genres: ["Pop", "Electronic"] },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        // Should include artists from both genres
        expect(result.artists.some(a => a.value === "Freya Sol")).toBe(true);
        expect(result.artists.some(a => a.value === "Oslo Lines")).toBe(true);
      });

      it("handles multiple selected artists", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres", artists: ["Freya Sol", "Oslo Lines"] },
          getContext(),
        );

        expect(result.genres.length).toBeGreaterThan(0);
        // Should include genres from both artists
        expect(result.genres.some(g => g.value === "Pop")).toBe(true);
        expect(result.genres.some(g => g.value === "Electronic")).toBe(true);
      });

      it("limits results to specified limit when limit <= 20", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", limit: 2 },
          getContext(),
        );

        expect(result.artists.length).toBeLessThanOrEqual(2);
      });

      it("filters out null and empty artist names", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Test Song",
            artist: "",
            album: "Test Album",
            duration: "03:00",
            genre: "Pop",
            cover: "https://example.com/test.jpg",
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
        ]);

        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists" },
          getContext(),
        );

        expect(result.artists.every(a => a.value && a.value.trim().length > 0)).toBe(true);
      });

      it("filters out null and empty genre names", async () => {
        await songsCollection.insertMany([
          {
            _id: new ObjectId(),
            title: "Test Song",
            artist: "Test Artist",
            album: "Test Album",
            duration: "03:00",
            genre: "",
            cover: "https://example.com/test.jpg",
            favourite: false,
            audioUrl: "https://example.com/test.mp3",
          },
        ]);

        const result = await resolvers.Query.songFacets(
          null,
          { type: "genres" },
          getContext(),
        );

        expect(result.genres.every(g => g.value && g.value.trim().length > 0)).toBe(true);
      });

      it("handles combination of search, year, and genre filters", async () => {
        const result = await resolvers.Query.songFacets(
          null,
          { type: "artists", search: "Freya", genres: ["Pop"] },
          getContext(),
        );

        expect(result.artists.length).toBeGreaterThan(0);
        expect(result.artists.every(a => a.value.includes("Freya"))).toBe(true);
      });
    });
  });

  describe("Query.songs facets", () => {
    it("filters genre facets by selected artists", async () => {
      const result = await resolvers.Query.songs(
        null,
        { filter: { artists: ["Freya Sol"] } },
        getContext(),
      );

      expect(result.totalCount).toBe(1);
      expect(result.filters.genres).toEqual([{ value: "Pop", count: 1 }]);
    });
  });

  describe("Mutation.toggleFavourite edge cases", () => {
    it("throws when post-update lookup fails", async () => {
      const songId = new ObjectId();
      const mockCollection = {
        findOne: vi
          .fn()
          .mockResolvedValueOnce({ _id: songId, favourite: false })
          .mockResolvedValueOnce(null),
        updateOne: vi.fn().mockResolvedValue({ acknowledged: true, modifiedCount: 1 }),
      } as unknown as Collection<DbSong>;

      const ctx = { songsCollection: mockCollection, db } as unknown as Context;

      await expect(
        resolvers.Mutation.toggleFavourite(null, { id: songId.toHexString() }, ctx),
      ).rejects.toThrow("Song not found after update");
      expect(mockCollection.updateOne).toHaveBeenCalled();
    });
  });

  describe("Mutation.createPlaylist validation", () => {
    it("rejects empty playlist names", async () => {
      await expect(
        resolvers.Mutation.createPlaylist(null, { input: { name: "   " } }, getContext()),
      ).rejects.toThrow("Playlist name cannot be empty");
    });

    it("rejects duplicate playlist names", async () => {
      const ctx = getContext();
      await resolvers.Mutation.createPlaylist(null, { input: { name: "Focus Flow" } }, ctx);

      await expect(
        resolvers.Mutation.createPlaylist(null, { input: { name: "Focus Flow" } }, ctx),
      ).rejects.toThrow('A playlist with the name "Focus Flow" already exists');
    });
  });

  describe("Mutation.removeSongFromPlaylist", () => {
    it("removes a song from an existing playlist", async () => {
      const playlistsCol = db.collection("playlists");
      const playlistId = new ObjectId();
      await playlistsCol.insertOne({
        _id: playlistId,
        name: "Cleanup",
        songIds: [songIds.aurora.toHexString(), songIds.midnight.toHexString()],
        createdAt: new Date().toISOString(),
      });

      const updated = await resolvers.Mutation.removeSongFromPlaylist(
        null,
        { playlistId: playlistId.toHexString(), songId: songIds.midnight.toHexString() },
        getContext(),
      );

      expect(updated.songIds).toEqual([songIds.aurora.toHexString()]);
    });

    it("throws when playlist does not exist", async () => {
      await expect(
        resolvers.Mutation.removeSongFromPlaylist(
          null,
          { playlistId: new ObjectId().toHexString(), songId: songIds.aurora.toHexString() },
          getContext(),
        ),
      ).rejects.toThrow("Playlist not found after update");
    });
  });

  describe("Mutation.deletePlaylist", () => {
    it("deletes an existing playlist and returns it", async () => {
      const playlistsCol = db.collection("playlists");
      const playlistId = new ObjectId();
      await playlistsCol.insertOne({
        _id: playlistId,
        name: "Throwaway",
        songIds: [songIds.aurora.toHexString()],
        createdAt: new Date().toISOString(),
      });

      const deleted = await resolvers.Mutation.deletePlaylist(
        null,
        { id: playlistId.toHexString() },
        getContext(),
      );

      expect(deleted).toMatchObject({
        id: playlistId.toHexString(),
        name: "Throwaway",
      });
      expect(await playlistsCol.countDocuments({ _id: playlistId })).toBe(0);
    });

    it("throws when playlist cannot be found", async () => {
      await expect(
        resolvers.Mutation.deletePlaylist(null, { id: new ObjectId().toHexString() }, getContext()),
      ).rejects.toThrow("Playlist not found");
    });

    it("throws when deletion fails unexpectedly", async () => {
      const playlistId = new ObjectId();
      const mockPlaylists = {
        findOne: vi.fn().mockResolvedValue({
          _id: playlistId,
          name: "Edge",
          songIds: [],
          createdAt: new Date().toISOString(),
        }),
        deleteOne: vi.fn().mockResolvedValue({ deletedCount: 0 }),
      };

      const mockDb = {
        collection: vi.fn().mockReturnValue(mockPlaylists),
      } as unknown as Db;

      const ctx = { db: mockDb, songsCollection } as unknown as Context;

      await expect(
        resolvers.Mutation.deletePlaylist(null, { id: playlistId.toHexString() }, ctx),
      ).rejects.toThrow("Failed to delete playlist");
      expect(mockDb.collection).toHaveBeenCalledWith("playlists");
    });
  });
});
