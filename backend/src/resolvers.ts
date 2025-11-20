// GraphQL resolvers
import { ObjectId, Filter, type Collection } from "mongodb";
import {
  aggregateFacetCounts,
  buildRelevancePipeline,
  buildSongQueries,
  buildSongSort,
  createSearchConditions,
  escapeRegex,
  normalizeValues,
  type SongFilterInput,
} from "./utils/search";
import type { DbSong, ApiSong, DbPlaylist, ApiPlaylist, Context, FilterOption, PlayStat, Song } from "./types";
export type { DbSong, ApiSong, DbPlaylist, ApiPlaylist, Context, FilterOption, PlayStat, Song } from "./types";

export interface SongFilters {
  artists: FilterOption[];
  genres: FilterOption[];
}

// The timezone used to round timestamps so analytics stay consistent everywhere the system is deployed
const APP_TIMEZONE = process.env.APP_TIMEZONE ?? process.env.TZ ?? "UTC";

function parseDurationSeconds(duration?: string): number | undefined {
  if (!duration) return undefined;
  const match = duration.match(/^(\d+):(\d{1,2})$/);
  if (!match) return undefined;
  const minutes = Number(match[1]);
  const seconds = Number(match[2]);
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) return undefined;
  return minutes * 60 + seconds;
}

function startOfCurrentMonth(): Date {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  return monthStart;
}

function todayBounds(): { start: Date; end: Date } {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);
  return { start, end };
}

async function aggregateListeningByHour({
  playsCollection,
  start,
  end,
}: {
  playsCollection: Collection<PlayStat>;
  start: Date;
  end: Date;
}): Promise<Array<{ _id: Date; totalListenSec: number }>> {
  return playsCollection
    .aggregate<{ _id: Date; totalListenSec: number }>([
      {
        $match: {
          startedAt: {
            $gte: start.toISOString(),
            $lt: end.toISOString(),
          },
        },
      },
      {
        $addFields: {
          bucket: {
            $dateTrunc: {
              date: { $toDate: "$startedAt" },
              unit: "hour",
              timezone: APP_TIMEZONE,
            },
          },
        },
      },
      {
        $group: {
          _id: "$bucket",
          totalListenSec: { $sum: "$durationSec" },
        },
      },
      { $sort: { _id: 1 } },
    ])
    .toArray();
}

async function findTopSongSince({
  playsCollection,
  songsCollection,
  since,
}: {
  playsCollection: Collection<PlayStat>;
  songsCollection: Collection<DbSong>;
  since: Date;
}): Promise<{ songDoc: DbSong; totalListenSec: number } | null> {
  const rows = await playsCollection
    .aggregate<{ _id: string; totalListenSec: number }>([
      { $match: { startedAt: { $gte: since.toISOString() } } },
      {
        $group: {
          _id: "$songId",
          totalListenSec: { $sum: "$durationSec" },
        },
      },
      { $sort: { totalListenSec: -1 } },
      { $limit: 1 },
    ])
    .toArray();

  const best = rows[0];
  if (!best) return null;

  const songDoc = await songsCollection.findOne({ _id: new ObjectId(best._id) });
  if (!songDoc) return null;

  return { songDoc, totalListenSec: best.totalListenSec };
}

async function findArtistCover(artist: string, songsCollection: Collection<DbSong>): Promise<string | null> {
  const exact = await songsCollection.findOne(
    { artist, cover: { $exists: true, $ne: "" } },
    { projection: { cover: 1 }, sort: { _id: 1 } }
  );
  if (exact?.cover) return exact.cover;

  const fallback = await songsCollection.findOne(
    {
      artist: { $regex: escapeRegex(artist), $options: "i" },
      cover: { $exists: true, $ne: "" },
    },
    { projection: { cover: 1 }, sort: { _id: 1 } }
  );

  return fallback?.cover ?? null;
}

async function findTopArtistsSince({
  playsCollection,
  songsCollection,
  since,
  limit,
}: {
  playsCollection: Collection<PlayStat>;
  songsCollection: Collection<DbSong>;
  since: Date;
  limit: number;
}): Promise<Array<{ artist: string; totalListenSec: number; cover: string | null }>> {
  const rows = await playsCollection
    .aggregate<{ _id: string; totalListenSec: number }>([
      { $match: { startedAt: { $gte: since.toISOString() } } },
      {
        $group: {
          _id: "$artist",
          totalListenSec: { $sum: "$durationSec" },
        },
      },
      { $sort: { totalListenSec: -1 } },
      { $limit: limit },
    ])
    .toArray();

  return Promise.all(
    rows.map(async (r) => {
      const cover = await findArtistCover(r._id, songsCollection);
      return {
        artist: r._id,
        totalListenSec: r.totalListenSec,
        cover,
      };
    })
  );
}

// Load counts for genres and artists
async function loadSongFacets(
  songsCollection: Collection<DbSong>,
  filter?: SongFilterInput,
): Promise<SongFilters> {
  // Build base match conditions (search) that apply to both artist and genre facets
  const baseMatch: Filter<DbSong> = {};
  
  if (filter?.search && filter.search.trim().length > 0) {
    const trimmed = filter.search.trim();
    baseMatch.$or = createSearchConditions(trimmed);
  }

  // Set up search filters for both artist and genre facets.
  const artistMatch: Filter<DbSong> = { ...baseMatch };
  const genres = normalizeValues(filter?.genre, filter?.genres);
  if (genres) {
    artistMatch.genre = { $in: genres };
  }

  // For genre facets: include selected artists but not selected genres
  const genreMatch: Filter<DbSong> = { ...baseMatch };
  const artists = normalizeValues(filter?.artist, filter?.artists);
  if (artists) {
    genreMatch.artist = { $in: artists };
  }

  const [artistFacets, genreFacets] = await Promise.all([
    aggregateFacetCounts({ collection: songsCollection, match: artistMatch, type: "artists" }),
    aggregateFacetCounts({ collection: songsCollection, match: genreMatch, type: "genres" }),
  ]);

  return {
    artists: artistFacets,
    genres: genreFacets,
  };
}

// Convert a MongoDB song document into the GraphQL response shape
function toSong(doc: DbSong): ApiSong {
  const res: ApiSong = {
    id: doc._id.toHexString(),
    title: doc.title,
    artist: doc.artist,
    album: doc.album,
    genre: doc.genre,
    cover: doc.cover,

  };
  const durationSeconds = parseDurationSeconds(doc.duration);
  if (durationSeconds !== undefined) {
    res.duration = durationSeconds;
  }
  if (doc.audioUrl !== undefined) res.audioUrl = doc.audioUrl;
  if (doc.favourite !== undefined) res.favourite = doc.favourite;

  return res;
}

export const resolvers = {
  Query: {
    songFacets: async (
      _parent: unknown,
      args: { type: "artists" | "genres"; search?: string; artistNameSearch?: string; genre?: string; artist?: string; genres?: string[]; artists?: string[]; limit?: number },
      { songsCollection }: Context
    ): Promise<SongFilters> => {
      // Base filters shared by both facet types
      const baseMatch: Filter<DbSong> = {};
      
      if (args.search && args.search.trim().length > 0) {
        const trimmed = args.search.trim();
        baseMatch.$or = createSearchConditions(trimmed);
      }

      if (args.type === "artists") {
        // When building artist facets, respect genre filters but ignore artist filters
        const artistMatch: Filter<DbSong> = { ...baseMatch };
        const genres = normalizeValues(args.genre, args.genres);
        if (genres) {
          artistMatch.genre = { $in: genres };
        }
        const artists = await aggregateFacetCounts({
          collection: songsCollection,
          match: artistMatch,
          type: "artists",
          limit: args.limit ?? 5,
          nameSearch: args.artistNameSearch,
        });
        return {
          artists,
          genres: []
        };
      } else if (args.type === "genres") {
        const genreMatch: Filter<DbSong> = { ...baseMatch };
        const artists = normalizeValues(args.artist, args.artists);
        if (artists) {
          genreMatch.artist = { $in: artists };
        }
        const genres = await aggregateFacetCounts({
          collection: songsCollection,
          match: genreMatch,
          type: "genres",
          limit: args.limit ?? 5,
        });
        return {
          artists: [],
          genres
        };
      }
      return { artists: [], genres: [] };
    },
    // Main songs resolver: filters, sorts, paginates, and returns facets + totals
    songs: async (
      _parent: unknown,
      args: {
        first?: number;
        offset?: number;
        filter?: SongFilterInput;
        sort?: { field: "TITLE" | "ARTIST" | "ALBUM" | "GENRE"; order: "ASC" };
        sortMode?: "DEFAULT" | "ALPHABETICAL";
      },
      { songsCollection }: Context,
    ): Promise<{
      songs: ApiSong[];
      totalCount: number;
      filters: SongFilters;
    }> => {
      const { first = 7, offset = 0, filter, sort, sortMode } = args;
      const songMatch = buildSongQueries(filter);

      const trimmedSearch = filter?.search?.trim() ?? "";
      const effectiveSortMode: "DEFAULT" | "ALPHABETICAL" = sortMode ?? "DEFAULT";
      const sortObj = buildSongSort(sort, effectiveSortMode);

      const useRelevanceSort =
        trimmedSearch.length > 0 && effectiveSortMode === "DEFAULT" && !sort;

      // Build the MongoDB cursor so pagination and sorting happen server-side
      let cursor = songsCollection.find(songMatch);
      if (Object.keys(sortObj).length > 0) cursor = cursor.sort(sortObj);
      if (offset && offset > 0) cursor = cursor.skip(offset);
      if (first && first > 0) cursor = cursor.limit(first);

      // Fetch rows, total counts, and facet metadata concurrently
      const [docs, totalCount, filters] = await Promise.all([
        useRelevanceSort
          ? songsCollection
              .aggregate<DbSong>(buildRelevancePipeline({ songMatch, first, offset, searchTerm: trimmedSearch }))
              .toArray()
          : cursor.toArray(),
        songsCollection.countDocuments(songMatch),
        loadSongFacets(songsCollection, filter),
      ]);
      return {
        songs: docs.map(toSong),
        totalCount,
        filters,
      };
    },
    // List playlists ordered by creation date for the playlists screen
    playlists: async (
      _parent: unknown,
      _args: unknown,
      { db }: Context,
    ): Promise<ApiPlaylist[]> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const items = await playlistsCol.find({}).sort({ createdAt: -1 }).toArray();
      return items.map((p) => ({
        id: p._id.toHexString(),
        name: p.name,
        songIds: p.songIds ?? [],
        createdAt: p.createdAt,
      }));
    },

    // Resolve a playlist by exact name (used for deep links)
    playlistByName: async (
      _parent: unknown,
      { name }: { name: string },
      { db }: Context,
    ): Promise<ApiPlaylist | null> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const p = await playlistsCol.findOne({ name });
      if (!p) return null;
      return {
        id: p._id.toHexString(),
        name: p.name,
        songIds: p.songIds ?? [],
        createdAt: p.createdAt,
      };
    },

    searchSongs: async (
      _parent: unknown,
      { query, limit = 50 }: { query: string; limit?: number },
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      const trimmed = query.trim();
      if (!trimmed) return [];

      const searchFilter: Filter<DbSong> = { $or: createSearchConditions(trimmed) };

      let cursor = songsCollection.find(searchFilter);
      if (limit && limit > 0) {
        cursor = cursor.limit(limit);
      }
      const docs = await cursor.toArray();
      return docs.map(toSong);
    },

    // Return songs marked as favourites
    favouriteSongs: async (
      _parent: unknown,
      _args: unknown,
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      const docs = await songsCollection.find({ favourite: true }).toArray();
      return docs.map(toSong);
    },

    // Monthly leaderboard: the song with the most listening time
    topSongThisMonth: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      const playsCol = db.collection<PlayStat>("stats");
      const best = await findTopSongSince({ playsCollection: playsCol, songsCollection, since: startOfCurrentMonth() });
      if (!best) return null;

      return {
        id: best.songDoc._id.toHexString(),
        title: best.songDoc.title,
        artist: best.songDoc.artist,
        album: best.songDoc.album,
        cover: best.songDoc.cover,
        totalListenSec: best.totalListenSec,
      };
    },

    // Monthly leaderboard: the top three artists by listening time
    topArtistsThisMonth: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      const playsCol = db.collection<PlayStat>("stats");
      return findTopArtistsSince({
        playsCollection: playsCol,
        songsCollection,
        since: startOfCurrentMonth(),
        limit: 3,
      });
    },

    // Group today's listening by hour for the timeline chart
    listeningTimelineToday: async (
      _parent: unknown,
      _args: unknown,
      { db }: Context,
    ) => {
      const playsCol = db.collection<PlayStat>("stats");
      const { start: todayStart, end: tomorrowStart } = todayBounds();
      const rows = await aggregateListeningByHour({ playsCollection: playsCol, start: todayStart, end: tomorrowStart });

      return rows.map((r) => ({
        time: r._id.toISOString(),
        totalListenSec: r.totalListenSec,
      }));
    },

    // Aggregated stats for the dashboard summary and timeline
    monthlyStats: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      const playsCol = db.collection<PlayStat>("stats");
      const monthStart = startOfCurrentMonth();
      const { start: todayStart, end: tomorrowStart } = todayBounds();

      const bestSong = await findTopSongSince({ playsCollection: playsCol, songsCollection, since: monthStart });

      const topSong = bestSong
        ? {
            title: bestSong.songDoc.title,
            artist: bestSong.songDoc.artist,
            cover: bestSong.songDoc.cover ?? null,
            playCount: Math.round(bestSong.totalListenSec / 60),
          }
        : null;

      const topArtists = await findTopArtistsSince({
        playsCollection: playsCol,
        songsCollection,
        since: monthStart,
        limit: 3,
      }).then((artists) =>
        artists.map((artist) => ({
          artist: artist.artist,
          cover: artist.cover,
          playCount: Math.round(artist.totalListenSec / 60),
        }))
      );

      const timelineRows = await aggregateListeningByHour({
        playsCollection: playsCol,
        start: todayStart,
        end: tomorrowStart,
      });

      const listeningTimeline = timelineRows.map((r) => ({
        date: r._id.toISOString(),
        count: Math.round(r.totalListenSec / 60), // minutes of listening captured in this hour
      }));

      return {
        topSong,
        topArtists,
        listeningTimeline,
      };
    },
  },

  Playlist: {
    // Resolve playlist songs, keeping the saved order and skipping bad IDs
    songs: async (
      parent: ApiPlaylist,
      _args: unknown,
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      const songIds = Array.isArray(parent.songIds) ? parent.songIds : [];
      if (songIds.length === 0) return [];

      const ids = songIds
        .filter((id): id is string => typeof id === "string" && id.length > 0)
        .map((id) => {
          try {
            return new ObjectId(id);
          } catch {
            return null;
          }
        })
        .filter((v): v is ObjectId => v !== null);

      const docs = await songsCollection.find({ _id: { $in: ids } } as Filter<DbSong>).toArray();

      const map = new Map<string, DbSong>(docs.map((d) => [d._id.toHexString(), d]));
      return songIds
        .map((id) => (id ? map.get(id) : undefined))
        .filter((doc): doc is DbSong => !!doc)
        .map(toSong);
    },
  },

  Mutation: {
    // Flip the favourite flag on a song and return it
    toggleFavourite: async (
      _parent: unknown,
      { id }: { id: string },
      { songsCollection }: Context,
    ): Promise<ApiSong> => {
      const _id = new ObjectId(id);

      const existing = await songsCollection.findOne({ _id });
      if (!existing) {
        throw new Error("Song not found");
      }

      const newValue = !existing.favourite;

      await songsCollection.updateOne(
        { _id },
        { $set: { favourite: newValue } }
      );

      const updated = await songsCollection.findOne({ _id });
      if (!updated) {
        throw new Error("Song not found after update");
      }

      return toSong(updated);
    },

    // Create a playlist and return it
    createPlaylist: async (
      _parent: unknown,
      { input }: { input: { name: string; songIds?: string[] } },
      { db }: Context,
    ): Promise<ApiPlaylist> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const name = input.name?.trim();

      if (!name) {
        throw new Error("Playlist name cannot be empty");
      }

      // Prevent duplicate playlist names
      const existing = await playlistsCol.findOne({ name });
      if (existing) {
        throw new Error(`A playlist with the name "${name}" already exists`);
      }

      const doc: Omit<DbPlaylist, "_id"> = {
        name,
        songIds: Array.isArray(input.songIds) ? input.songIds : [],
        createdAt: new Date().toISOString(),
      };

      const result = await playlistsCol.insertOne(doc as DbPlaylist);
      const created = await playlistsCol.findOne({ _id: result.insertedId });
      if (!created) throw new Error("Failed to create playlist");

      return {
        id: created._id.toHexString(),
        name: created.name,
        songIds: created.songIds ?? [],
        createdAt: created.createdAt,
      };
    },

    // Add a song to a playlist without creating duplicates
    addSongToPlaylist: async (
      _parent: unknown,
      { playlistId, songId }: { playlistId: string; songId: string },
      { db }: Context,
    ): Promise<ApiPlaylist> => {

      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const _id = new ObjectId(playlistId);

      await playlistsCol.updateOne({ _id }, { $addToSet: { songIds: songId } });

      const updated = await playlistsCol.findOne({ _id });
      if (!updated) throw new Error("Playlist not found after update");

      return {
        id: updated._id.toHexString(),
        name: updated.name,
        songIds: updated.songIds ?? [],
        createdAt: updated.createdAt,
      };
    },

    // Remove a song from a playlist
    removeSongFromPlaylist: async (
      _parent: unknown,
      { playlistId, songId }: { playlistId: string; songId: string },
      { db }: Context,
    ): Promise<ApiPlaylist> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const _id = new ObjectId(playlistId);

      await playlistsCol.updateOne({ _id }, { $pull: { songIds: songId } });

      const updated = await playlistsCol.findOne({ _id });
      if (!updated) throw new Error("Playlist not found after update");

      return {
        id: updated._id.toHexString(),
        name: updated.name,
        songIds: updated.songIds ?? [],
        createdAt: updated.createdAt,
      };
    },

    // Delete a playlist and return the removed record
    deletePlaylist: async (
      _parent: unknown,
      { id }: { id: string },
      { db }: Context,
    ): Promise<ApiPlaylist> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const _id = new ObjectId(id);

      // Grab the playlist first so we can return it after deletion
      const existing = await playlistsCol.findOne({ _id });
      if (!existing) {
        throw new Error("Playlist not found");
      }

      // Delete the playlist
      const result = await playlistsCol.deleteOne({ _id });
      if (result.deletedCount === 0) {
        throw new Error("Failed to delete playlist");
      }

      return {
        id: existing._id.toHexString(),
        name: existing.name,
        songIds: existing.songIds ?? [],
        createdAt: existing.createdAt,
      };
    },

    // Record a playback event for analytics
    logPlay: async (
      _parent: unknown,
      { songId, durationSec }: { songId: string; durationSec: number },
      { db, songsCollection }: Context,
    ): Promise<boolean> => {
      const _id = new ObjectId(songId);
      const songDoc = await songsCollection.findOne({ _id });
      if (!songDoc) throw new Error("Song not found");

      const playsCol = db.collection<PlayStat>("stats");
      await playsCol.insertOne({
        songId,
        artist: songDoc.artist,
        startedAt: new Date().toISOString(),
        durationSec,
      });

      return true;
    },
  },
};
