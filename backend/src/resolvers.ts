// GraphQL resolvers
import { Collection, ObjectId, Db, Filter, type Document } from "mongodb";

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
  spotifyId?: string;
}

// API model for songs (what GraphQL returns)
export interface ApiSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: number;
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
  search?: string | undefined;
  genre?: string | undefined;
  artist?: string | undefined;
  genres?: string[] | undefined;
  artists?: string[] | undefined;
  year?: number | undefined;
}

interface AggregatedFacet {
  _id: string;
  count: number;
}



// The timezone used to round timestamps so analytics stay consistent everywhere the system is deployed
const APP_TIMEZONE = process.env.APP_TIMEZONE ?? process.env.TZ ?? "UTC";

// MongoDB fields evaluated during free-text search operations.
const SEARCHABLE_FIELDS: Array<keyof Pick<DbSong, "title" | "artist" | "album" | "genre">> = [
  "title",
  "artist",
  "album",
  "genre",
];

// Accepts either a scalar string or an array and returns a trimmed, de-duplicated list.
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

// Escape user input to keep regex behavior safe, like MongoDB suggests.
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Build an $or filter that checks the search term on every song text field.
function createSearchConditions(term: string): Filter<DbSong>[] {
  const regex = new RegExp(`\\b${escapeRegex(term)}\\b`, "i");
  return SEARCHABLE_FIELDS.map((field) => ({ [field]: regex })) as Filter<DbSong>[];
}

// Produce two related match objects: one for fetching song documents, one for faceting.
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

// Build a relevance-first aggregation pipeline so prefix matches float to the top when searching.
function buildRelevancePipeline({
  songMatch,
  first,
  offset,
  searchTerm,
}: {
  songMatch: Filter<DbSong>;
  first?: number;
  offset?: number;
  searchTerm: string;
}): Document[] {
  const escaped = escapeRegex(searchTerm);
  const containsRegex = new RegExp(`\\b${escaped}\\b`, "i");
  // Require the search term to be the first word (whole-word match) for stronger prefix relevance.
  const startsWithRegex = new RegExp(`^\\s*${escaped}\\b`, "i");

  const pipeline: Document[] = [
    { $match: songMatch },
    {
      $addFields: {
        titlePrefixScore: {
          $cond: [{ $regexMatch: { input: "$title", regex: startsWithRegex } }, 1, 0],
        },
        artistPrefixScore: {
          $cond: [{ $regexMatch: { input: "$artist", regex: startsWithRegex } }, 1, 0],
        },
        titleContainsScore: {
          $cond: [{ $regexMatch: { input: "$title", regex: containsRegex } }, 1, 0],
        },
        artistContainsScore: {
          $cond: [{ $regexMatch: { input: "$artist", regex: containsRegex } }, 1, 0],
        },
        albumContainsScore: {
          $cond: [{ $regexMatch: { input: "$album", regex: containsRegex } }, 1, 0],
        },
        genreContainsScore: {
          $cond: [{ $regexMatch: { input: "$genre", regex: containsRegex } }, 1, 0],
        },
        titleLower: { $toLower: "$title" },
      },
    },
    {
      $sort: {
        titlePrefixScore: -1,
        artistPrefixScore: -1,
        titleContainsScore: -1,
        artistContainsScore: -1,
        albumContainsScore: -1,
        genreContainsScore: -1,
        titleLower: 1,
      },
    },
  ];

  if (offset && offset > 0) pipeline.push({ $skip: offset });
  if (first && first > 0) pipeline.push({ $limit: first });

  return pipeline;
}

// Compute genre/artist facet counts to feed the filter UI with dynamic filtering
async function loadSongFacets(
  songsCollection: Collection<DbSong>,
  filter?: SongFilterInput,
): Promise<SongFilters> {
  console.log("loadSongFacets called with filter:", JSON.stringify(filter, null, 2));
  
  // Build base match conditions (search, year) that apply to both artist and genre facets
  const baseMatch: Filter<DbSong> = {};
  
  if (filter?.search && filter.search.trim().length > 0) {
    const trimmed = filter.search.trim();
    baseMatch.$or = createSearchConditions(trimmed);
  }
  
  if (typeof filter?.year === "number") {
    baseMatch.year = filter.year;
  }

  // For artist facets: include selected genres but not selected artists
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

  // Run separate aggregations for artists and genres with their respective filters
  const [artistResults, genreResults] = await Promise.all([
    songsCollection.aggregate<AggregatedFacet>([
      ...(Object.keys(artistMatch).length > 0 ? [{ $match: artistMatch }] : []),
      {
        $group: { _id: "$artist", count: { $sum: 1 } }
      },
      { $match: { _id: { $nin: [null, ""] } } },
      { $sort: { count: -1, _id: 1 } }
    ]).toArray(),
    songsCollection.aggregate<AggregatedFacet>([
      ...(Object.keys(genreMatch).length > 0 ? [{ $match: genreMatch }] : []),
      {
        $group: { _id: "$genre", count: { $sum: 1 } }
      },
      { $match: { _id: { $nin: [null, ""] } } },
      { $sort: { count: -1, _id: 1 } }
    ]).toArray()
  ]);

  console.log("Artist aggregation results:", artistResults.length, "items");
  console.log("Genre aggregation results:", genreResults.length, "items");
  console.log("Sample artist results:", artistResults.slice(0, 3));
  console.log("Sample genre results:", genreResults.slice(0, 3));

  const toFilterOptions = (items: AggregatedFacet[] = []): FilterOption[] =>
    items.map((item) => ({
      value: item._id,
      count: item.count,
    }));

  const result = {
    artists: toFilterOptions(artistResults),
    genres: toFilterOptions(genreResults),
  };

  console.log("Final filter result:", JSON.stringify(result, null, 2));
  return result;
}

// Convert a MongoDB song record into the GraphQL API representation
function toSong(doc: DbSong): ApiSong {
  const res: ApiSong = {
    id: doc._id.toHexString(),
    title: doc.title,
    artist: doc.artist,
    album: doc.album,
    genre: doc.genre,
    cover: doc.cover,

  };
  if (doc.duration !== undefined) {
    const [mStr, sStr] = doc.duration.split(":").map(Number);
    const m = Number(mStr) || 0;
    const s = Number(sStr) || 0;
    const totalSeconds = m * 60 + s;
    res.duration = totalSeconds;
  }
  if (doc.year !== undefined) res.year = doc.year;
  if (doc.audioUrl !== undefined) res.audioUrl = doc.audioUrl;
  if (doc.favourite !== undefined) res.favourite = doc.favourite;

  return res;
}

export const resolvers = {
  Query: {
    songFacets: async (
      _parent: unknown,
      args: { type: "artists" | "genres"; search?: string; artistNameSearch?: string; genre?: string; artist?: string; genres?: string[]; artists?: string[]; year?: number; limit?: number },
      { songsCollection }: Context
    ): Promise<SongFilters> => {
      // Build base match conditions (search, year) that apply to both artist and genre facets
      const baseMatch: Filter<DbSong> = {};
      
      if (args.search && args.search.trim().length > 0) {
        const trimmed = args.search.trim();
        baseMatch.$or = createSearchConditions(trimmed);
      }
      
      if (typeof args.year === "number") {
        baseMatch.year = args.year;
      }

      if (args.type === "artists") {
        // For artist facets: include selected genres but not selected artists
        const artistMatch: Filter<DbSong> = { ...baseMatch };
        const genres = normalizeValues(args.genre, args.genres);
        if (genres) {
          artistMatch.genre = { $in: genres };
        }
        
        let artists = await songsCollection.aggregate<AggregatedFacet>([
          ...(Object.keys(artistMatch).length > 0 ? [{ $match: artistMatch }] : []),
          { $group: { _id: "$artist", count: { $sum: 1 } } },
          { $match: { _id: { $nin: [null, ""] } } },
          { $sort: { count: -1, _id: 1 } }
        ]).toArray();
        
        console.log(`🎤 Artist facets - Total artists from DB: ${artists.length}, artistNameSearch: "${args.artistNameSearch}"`);
        
        // Filter by artist name if artistNameSearch is provided
        if (args.artistNameSearch && args.artistNameSearch.trim().length > 0) {
          const searchLower = args.artistNameSearch.trim().toLowerCase();
          const beforeFilter = artists.length;
          artists = artists.filter(a => a._id.toLowerCase().includes(searchLower));
          console.log(`🔍 Filtered from ${beforeFilter} to ${artists.length} artists matching "${searchLower}"`);
          console.log(`📋 Matching artists:`, artists.slice(0, 5).map(a => a._id));
          // When searching, return top 5 matching artists by count
          artists = artists.slice(0, 5);
        } else if ((args.limit ?? 5) > 20) {
          // View all mode: sort alphabetically and limit to requested amount
          artists = [...artists].sort((a, b) => a._id.localeCompare(b._id, 'nb', { sensitivity: 'base' }));
          artists = artists.slice(0, args.limit);
        } else {
          // Normal mode: top N by count
          artists = artists.slice(0, args.limit ?? 5);
        }
        return {
          artists: artists.map(a => ({ value: a._id, count: a.count })),
          genres: []
        };
      } else if (args.type === "genres") {
        // For genre facets: include selected artists but not selected genres
        const genreMatch: Filter<DbSong> = { ...baseMatch };
        const artists = normalizeValues(args.artist, args.artists);
        if (artists) {
          genreMatch.artist = { $in: artists };
        }
        
        let genres = await songsCollection.aggregate<AggregatedFacet>([
          ...(Object.keys(genreMatch).length > 0 ? [{ $match: genreMatch }] : []),
          { $group: { _id: "$genre", count: { $sum: 1 } } },
          { $match: { _id: { $nin: [null, ""] } } },
          { $sort: { count: -1, _id: 1 } }
        ]).toArray();
        
        if ((args.limit ?? 5) > 20) {
          // View all mode: sort alphabetically and limit to requested amount
          genres = [...genres].sort((a, b) => a._id.localeCompare(b._id, 'nb', { sensitivity: 'base' }));
          genres = genres.slice(0, args.limit);
        } else {
          genres = genres.slice(0, args.limit ?? 5);
        }
        return {
          artists: [],
          genres: genres.map(g => ({ value: g._id, count: g.count }))
        };
      }
      return { artists: [], genres: [] };
    },
    // Core listing resolver: applies text filters, sorting and returns facets + totals.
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
      const { first = 7, offset = 0, filter, sort, sortMode } = args;
      const { songMatch, facetMatch } = buildSongQueries(filter);

      const trimmedSearch = filter?.search?.trim() ?? "";
      // Translate GraphQL sort inputs into MongoDB sort instructions and respect defaults.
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

      const useRelevanceSort =
        trimmedSearch.length > 0 && effectiveSortMode === "BEST_MATCH" && !sort;

      // Compose a MongoDB cursor so pagination and sorting happen server-side
      let cursor = songsCollection.find(songMatch);
      if (Object.keys(sortObj).length > 0) cursor = cursor.sort(sortObj);
      if (offset && offset > 0) cursor = cursor.skip(offset);
      if (first && first > 0) cursor = cursor.limit(first);

      // Fetch rows, total counts, and facet metadata concurrently to reduce latency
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
    // Fetch all playlists ordered by creation date for playlist overview screens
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

    // Resolve a single playlist by case-sensitive name, enabling deep-link navigation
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

    // Return songs explicitly marked as favourites
    favouriteSongs: async (
      _parent: unknown,
      _args: unknown,
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      const docs = await songsCollection.find({ favourite: true }).toArray();
      return docs.map(toSong);
    },

    // Monthly leaderboard: identifies the single song with the highest accumulated listen time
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

    // Monthly leaderboard: returns the top three artists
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
                artist: { $regex: escapeRegex(r._id), $options: "i" },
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

    // Hourly aggregation for today's listening activity, used to plot the timeline chart.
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

    // Combined analytics resolver powering the dashboard summary cards and timeline.
    monthlyStats: async (
      _parent: unknown,
      _args: unknown,
      { db, songsCollection }: Context,
    ) => {
      // Pin the start of the current month so downstream queries are consistently scoped.
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      // Track today's acitvity for the listening timeline chart
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(todayStart.getDate() + 1);

      const playsCol = db.collection("stats");

      // shows top song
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
            playCount: Math.round(best.totalListenSec / 60),
          };
        }
      }

      // shows top 3 artists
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
                artist: { $regex: escapeRegex(r._id), $options: "i" },
                cover: { $exists: true, $ne: "" },
              },
              { projection: { cover: 1 }, sort: { _id: 1 } }
            );
          }

          return {
            artist: r._id,
            cover: songDoc?.cover ?? null,
            // Convert seconds to minutes
            playCount: Math.round(r.totalListenSec / 60),
          };
        })
      );

      // --- TIMELINE 
      // reusing listeningTimelineThisMonth but reshape the payload for the dashboard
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
    // Resolve the playlist's song list while preserving the original order
    // ignoring bad IDs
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
    // change the boolean favourite flag and return the API representation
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

    // Insert a new playlist document and echo it using API types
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

      // Check if a playlist with this name already exists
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

    // Ensure a song exists in a playlist without duplicating entries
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

    // Remove a song from a playlist by removing the songId from the songIds array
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

    // Delete a playlist by ID and return the deleted playlist
    deletePlaylist: async (
      _parent: unknown,
      { id }: { id: string },
      { db }: Context,
    ): Promise<ApiPlaylist> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const _id = new ObjectId(id);

      // Find the playlist before deleting to return it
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

    // Persist a playback event so analytics resolvers can aggregate listening behaviour.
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
