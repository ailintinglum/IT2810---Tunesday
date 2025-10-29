import { Collection, ObjectId, Db, Filter } from "mongodb";

export interface DbSong {
  _id: ObjectId;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  year?: number;
  audioUrl?: string;
  favourite?: boolean;
}

// API model for songs (what GraphQL returns)
export interface ApiSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  year?: number;
  audioUrl?: string;
  favourite?: boolean;
}

export interface DbPlaylist {
  _id: ObjectId;
  name: string;
  songIds: string[];
  createdAt: string;
}

// API model for playlists (what GraphQL returns)
export interface ApiPlaylist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
}

export interface Context {
  songsCollection: Collection<DbSong>;
  db: Db;
}

export type Song = DbSong;

export interface FilterOption {
  value: string;
  count: number;
}

export interface SongFilters {
  artists: FilterOption[];
  genres: FilterOption[];
}

interface SongFilterInput {
  search?: string;
  genre?: string;
  artist?: string;
  genres?: string[];
  artists?: string[];
  year?: number;
}

interface AggregatedFacet {
  _id: string;
  count: number;
}

interface SongsFacetResult {
  artists: AggregatedFacet[];
  genres: AggregatedFacet[];
}

const APP_TIMEZONE = process.env.APP_TIMEZONE ?? process.env.TZ ?? "UTC";

const SEARCHABLE_FIELDS: Array<keyof Pick<DbSong, "title" | "artist" | "album" | "genre">> = [
  "title",
  "artist",
  "album",
  "genre",
];

function normalizeValues(single?: string, multiple?: string[]): string[] | undefined {
  const values = new Set<string>();
  if (Array.isArray(multiple)) {
    multiple.forEach((value) => {
      const trimmed = value?.trim();
      if (trimmed) values.add(trimmed);
    });
  }
  if (typeof single === "string") {
    const trimmed = single.trim();
    if (trimmed) values.add(trimmed);
  }
  return values.size > 0 ? Array.from(values) : undefined;
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createSearchConditions(term: string): Filter<DbSong>[] {
  const regex = new RegExp(escapeRegex(term), "i");
  return SEARCHABLE_FIELDS.map((field) => ({ [field]: regex })) as Filter<DbSong>[];
}

function buildSongQueries(filter?: SongFilterInput) {
  const songMatch: Filter<DbSong> = {};
  const facetMatch: Filter<DbSong> = {};

  if (!filter) {
    return { songMatch, facetMatch };
  }

  const { search, year } = filter;
  if (search && search.trim().length > 0) {
    const trimmed = search.trim();
    songMatch.$or = createSearchConditions(trimmed);
    facetMatch.$or = createSearchConditions(trimmed);
  }

  if (typeof year === "number") {
    songMatch.year = year;
    facetMatch.year = year;
  }

  const genres = normalizeValues(filter.genre, filter.genres);
  if (genres) {
    songMatch.genre = { $in: genres };
  }

  const artists = normalizeValues(filter.artist, filter.artists);
  if (artists) {
    songMatch.artist = { $in: artists };
  }

  return { songMatch, facetMatch };
}

async function loadSongFacets(
  songsCollection: Collection<DbSong>,
  facetMatch: Filter<DbSong>,
): Promise<SongFilters> {
  const pipeline: object[] = [];

  if (Object.keys(facetMatch).length > 0) {
    pipeline.push({ $match: facetMatch });
  }

  pipeline.push({
    $facet: {
      artists: [
        { $group: { _id: "$artist", count: { $sum: 1 } } },
        { $match: { _id: { $nin: [null, ""] } } },
        { $sort: { count: -1, _id: 1 } },
      ],
      genres: [
        { $group: { _id: "$genre", count: { $sum: 1 } } },
        { $match: { _id: { $nin: [null, ""] } } },
        { $sort: { count: -1, _id: 1 } },
      ],
    },
  });

  const [raw] = await songsCollection
    .aggregate<SongsFacetResult>(pipeline)
    .toArray();

  const toFilterOptions = (items: AggregatedFacet[] = []): FilterOption[] =>
    items.map((item) => ({
      value: item._id,
      count: item.count,
    }));

  return {
    artists: toFilterOptions(raw?.artists ?? []),
    genres: toFilterOptions(raw?.genres ?? []),
  };
}

function toSong(doc: DbSong): ApiSong {
  const res: ApiSong = {
    id: doc._id.toHexString(),
    title: doc.title,
    artist: doc.artist,
    album: doc.album,
    genre: doc.genre,
    cover: doc.cover,
  };
  if (doc.duration !== undefined) res.duration = doc.duration;
  if (doc.year !== undefined) res.year = doc.year;
  if (doc.audioUrl !== undefined) res.audioUrl = doc.audioUrl;
  if (doc.favourite !== undefined) res.favourite = doc.favourite;

  return res;
}

export const resolvers = {
  Query: {
    // Paginated songs with optional filter and sort
    songs: async (
      _parent: unknown,
      args: {
        first?: number;
        offset?: number;
        filter?: SongFilterInput;
        sort?: { field: "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR"; order: "ASC" | "DESC" };
        sortMode?: "BEST_MATCH" | "TITLE_ASC";
      },
      { songsCollection }: Context,
    ): Promise<{
      songs: ApiSong[];
      totalCount: number;
      filters: SongFilters;
    }> => {
      const { first, offset = 0, filter, sort, sortMode } = args;
      const { songMatch, facetMatch } = buildSongQueries(filter);

      const sortObj: Record<string, 1 | -1> = {};
      const fieldMap: Record<string, string> = {
        TITLE: "title",
        ARTIST: "artist",
        ALBUM: "album",
        GENRE: "genre",
        YEAR: "year",
      };

      const effectiveSortMode: "BEST_MATCH" | "TITLE_ASC" = sortMode ?? "BEST_MATCH";

      if (effectiveSortMode === "TITLE_ASC") {
        sortObj.title = 1;
      } else if (sort && effectiveSortMode === "BEST_MATCH") {
        const field = fieldMap[sort.field];
        if (field) {
          sortObj[field] = sort.order === "ASC" ? 1 : -1;
        }
      }

      let cursor = songsCollection.find(songMatch);
      if (Object.keys(sortObj).length > 0) cursor = cursor.sort(sortObj);
      if (offset && offset > 0) cursor = cursor.skip(offset);
      if (first && first > 0) cursor = cursor.limit(first);

      const [docs, totalCount, filters] = await Promise.all([
        cursor.toArray(),
        songsCollection.countDocuments(songMatch),
        loadSongFacets(songsCollection, facetMatch),
      ]);
      return {
        songs: docs.map(toSong),
        totalCount,
        filters,
      };
    },
    // Removed redundant block of code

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

    favouriteSongs: async (
      _parent: unknown,
      _args: unknown,
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      const docs = await songsCollection.find({ favourite: true }).toArray();
      return docs.map(toSong);
    },

    topSongThisMonth: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      const playsCol = db.collection("stats");

      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const pipeline = [
        { $match: { startedAt: { $gte: monthStart.toISOString() } } },
        {
          $group: {
            _id: "$songId",
            totalListenSec: { $sum: "$durationSec" },
          },
        },
        { $sort: { totalListenSec: -1 } },
        { $limit: 1 },
      ];

      const rows = await playsCol.aggregate(pipeline).toArray();
      const best = rows[0];
      if (!best) return null;

      const songDoc = await songsCollection.findOne({ _id: new ObjectId(best._id) });
      if (!songDoc) return null;

      return {
        id: songDoc._id.toHexString(),
        title: songDoc.title,
        artist: songDoc.artist,
        album: songDoc.album,
        cover: songDoc.cover,
        year: songDoc.year ?? null,
        totalListenSec: best.totalListenSec,
      };
    },

    topArtistsThisMonth: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      const playsCol = db.collection("stats");

      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const pipeline = [
        { $match: { startedAt: { $gte: monthStart.toISOString() } } },
        {
          $group: {
            _id: "$artist",
            totalListenSec: { $sum: "$durationSec" },
          },
        },
        { $sort: { totalListenSec: -1 } },
        { $limit: 3 },
      ];

      const rows = await playsCol.aggregate(pipeline).toArray();

      const results = await Promise.all(
        rows.map(async (r) => {
          let songDoc =
            (await songsCollection.findOne(
              { artist: r._id, cover: { $exists: true, $ne: "" } },
              { projection: { cover: 1 }, sort: { _id: 1 } }
            )) || null;

          if (!songDoc) {
            songDoc = await songsCollection.findOne(
              {
                artist: { $regex: r._id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
                cover: { $exists: true, $ne: "" },
              },
              { projection: { cover: 1 }, sort: { _id: 1 } }
            );
          }

          return {
            artist: r._id,
            totalListenSec: r.totalListenSec,
            cover: songDoc?.cover ?? null,
          };
        })
      );

      return results;
    },

    listeningTimelineThisMonth: async (
      _parent: unknown,
      _args: unknown,
      { db }: Context,
    ) => {
      const playsCol = db.collection("stats");

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(todayStart.getDate() + 1);

      const pipeline = [
        {
          $match: {
            startedAt: {
              $gte: todayStart.toISOString(),
              $lt: tomorrowStart.toISOString(),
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
      ];

      const rows = await playsCol.aggregate(pipeline).toArray();

      return rows.map((r) => ({
        time: r._id.toISOString(),
        totalListenSec: r.totalListenSec,
      }));
    },

    // <-- NY
    monthlyStats: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      // 1. Finn månedstart
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(todayStart.getDate() + 1);

      const playsCol = db.collection("stats");

      // --- TOP SONG (gjenbruker samme pipeline som topSongThisMonth)
      const topSongRows = await playsCol
        .aggregate([
          { $match: { startedAt: { $gte: monthStart.toISOString() } } },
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

      let topSong: {
        title: string;
        artist: string;
        cover: string | null;
        year: number | null;
        playCount: number;
      } | null = null;

      if (topSongRows[0]) {
        const best = topSongRows[0];
        const songDoc = await songsCollection.findOne({
          _id: new ObjectId(best._id),
        });

        if (songDoc) {
          topSong = {
            title: songDoc.title,
            artist: songDoc.artist,
            cover: songDoc.cover ?? null,
            year: songDoc.year ?? null,
            // vi kaller det "playCount" i MonthlyTopSong, men det er egentlig minutter
            playCount: Math.round(best.totalListenSec / 60),
          };
        }
      }

      // --- TOP ARTISTS (gjenbruker topArtistsThisMonth-pipeline)
      const topArtistRows = await playsCol
        .aggregate([
          { $match: { startedAt: { $gte: monthStart.toISOString() } } },
          {
            $group: {
              _id: "$artist",
              totalListenSec: { $sum: "$durationSec" },
            },
          },
          { $sort: { totalListenSec: -1 } },
          { $limit: 3 },
        ])
        .toArray();

      const topArtists = await Promise.all(
        topArtistRows.map(async (r) => {
          let songDoc =
            (await songsCollection.findOne(
              { artist: r._id, cover: { $exists: true, $ne: "" } },
              { projection: { cover: 1 }, sort: { _id: 1 } }
            )) || null;

          if (!songDoc) {
            songDoc = await songsCollection.findOne(
              {
                artist: { $regex: r._id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
                cover: { $exists: true, $ne: "" },
              },
              { projection: { cover: 1 }, sort: { _id: 1 } }
            );
          }

          return {
            artist: r._id,
            cover: songDoc?.cover ?? null,
            // samme greie: minutter lyttet
            playCount: Math.round(r.totalListenSec / 60),
          };
        })
      );

      // --- TIMELINE (gjenbruker listeningTimelineThisMonth, men mappet)
      const timelineRows = await playsCol
        .aggregate([
          {
            $match: {
              startedAt: {
                $gte: todayStart.toISOString(),
                $lt: tomorrowStart.toISOString(),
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

      const listeningTimeline = timelineRows.map((r) => ({
        date: r._id.toISOString(),
        count: Math.round(r.totalListenSec / 60), // minutter i denne timen
      }));

      return {
        topSong,
        topArtists,
        listeningTimeline,
      };
    },
  },

  Playlist: {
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

    createPlaylist: async (
      _parent: unknown,
      { input }: { input: { name: string; songIds?: string[] } },
      { db }: Context,
    ): Promise<ApiPlaylist> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const name = input.name?.trim();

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

    logPlay: async (
      _parent: unknown,
      { songId, durationSec }: { songId: string; durationSec: number },
      { db, songsCollection }: Context,
    ): Promise<boolean> => {
      const _id = new ObjectId(songId);
      const songDoc = await songsCollection.findOne({ _id });
      if (!songDoc) throw new Error("Song not found");

      const playsCol = db.collection("stats");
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
