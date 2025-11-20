import type { Collection, Filter, Document } from "mongodb";
import type { DbSong, FilterOption } from "../types";

const SEARCHABLE_FIELDS: Array<keyof Pick<DbSong, "title" | "artist" | "album" | "genre">> = [
  "title",
  "artist",
  "album",
  "genre",
];

const LARGE_LIMIT_ALPHA_SORT_THRESHOLD = 20;

export interface SongFilterInput {
  search?: string;
  genre?: string;
  artist?: string;
  genres?: string[];
  artists?: string[];
}

interface AggregatedFacet {
  _id: string;
  count: number;
}

// Takes one or many strings and then returns a clean list with no duplicates
export function normalizeValues(single?: string, multiple?: string[]): string[] | undefined {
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

// Escapes special regex characters in user input.
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Makes user input safe to use inside a regular expression
export function createSearchConditions(term: string): Filter<DbSong>[] {
  const regex = new RegExp(escapeRegex(term), "i");
  return SEARCHABLE_FIELDS.map((field) => ({ [field]: regex })) as Filter<DbSong>[];
}

// Builds match filters for songs.
export function buildSongQueries(filter?: SongFilterInput): Filter<DbSong> {
  const songMatch: Filter<DbSong> = {};
  if (!filter) return songMatch;

  const { search } = filter;
  if (search && search.trim().length > 0) {
    const trimmed = search.trim();
    songMatch.$or = createSearchConditions(trimmed);
  }
  const genres = normalizeValues(filter.genre, filter.genres);
  if (genres) {
    songMatch.genre = { $in: genres };
  }

  const artists = normalizeValues(filter.artist, filter.artists);
  if (artists) {
    songMatch.artist = { $in: artists };
  }

  return songMatch;
}

// Pipeline that ranks songs by how much they match a search word
export function buildRelevancePipeline({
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
  const escaped = escapeRegex(searchTerm); // Make the search term safe for regex
  const containsRegex = new RegExp(escaped, "i"); // Match anywhere in the text
  const startsWithRegex = new RegExp(`^\\s*${escaped}`, "i"); // Match only at the start of the text.

  const pipeline: Document[] = [
    { $match: songMatch },
    {
      // Add simple score fields for sorting
      $addFields: {
        // Strong match when title starts with the term
        titlePrefixScore: {
          $cond: [{ $regexMatch: { input: "$title", regex: startsWithRegex } }, 1, 0],
        },
        // Strong match when artist starts with the term.
        artistPrefixScore: {
          $cond: [{ $regexMatch: { input: "$artist", regex: startsWithRegex } }, 1, 0],
        },
        // Weak matches: appears anywhere.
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
        // only used for alphabetical sorting
        titleLower: { $toLower: "$title" },
      },
    },
    {
      // Sorts by best match first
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

type SortMode = "DEFAULT" | "ALPHABETICAL";
type SortField = "TITLE" | "ARTIST" | "ALBUM" | "GENRE";
type SortDirection = "ASC";

export function buildSongSort(
  sort: { field: SortField; order: SortDirection } | undefined,
  sortMode: SortMode,
): Record<string, 1 | -1> {
  const sortObj: Record<string, 1 | -1> = {};
  const fieldMap: Record<SortField, string> = {
    TITLE: "title",
    ARTIST: "artist",
    ALBUM: "album",
    GENRE: "genre",
  };

  if (sortMode === "ALPHABETICAL") {
    sortObj.title = 1;
  } else if (sortMode === "DEFAULT" && sort) {
    const field = fieldMap[sort.field];
    if (field) {
      sortObj[field] = sort.order === "ASC" ? 1 : -1;
    }
  }

  return sortObj;
}

export async function aggregateFacetCounts({
  collection,
  match,
  type,
  limit,
  nameSearch,
}: {
  collection: Collection<DbSong>;
  match: Filter<DbSong>;
  type: "artists" | "genres";
  limit?: number;
  nameSearch?: string | undefined;
}): Promise<FilterOption[]> {
  const field = type === "artists" ? "artist" : "genre";

  const pipeline: Document[] = [];
  if (Object.keys(match).length > 0) {
    pipeline.push({ $match: match });
  }

  pipeline.push(
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $match: { _id: { $nin: [null, ""] } } },
    { $sort: { count: -1, _id: 1 } },
  );

  const results = await collection.aggregate<AggregatedFacet>(pipeline).toArray();
  let items = results;

  const trimmedSearch = nameSearch?.trim().toLowerCase() ?? "";
  if (trimmedSearch) {
    items = items.filter((item) => item._id.toLowerCase().includes(trimmedSearch)).slice(0, 5);
  } else if (typeof limit === "number") {
    if (limit > LARGE_LIMIT_ALPHA_SORT_THRESHOLD) {
      items = [...items].sort((a, b) => a._id.localeCompare(b._id, "nb", { sensitivity: "base" }));
    }
    items = items.slice(0, limit);
  }

  const mapped = items.map((item) => ({
    value: item._id,
    count: item.count,
  }));

  return mapped;
}
