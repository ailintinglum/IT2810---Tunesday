import { describe, it, expectTypeOf } from "vitest";
import type { Song } from "../../src/types/Song";
import type { Playlist } from "../../src/types/Playlist";
import type {
  SongFilterInput,
  SongFilterOptions,
  SongSortField,
  SongSortMode,
} from "../../src/types/SongFilters";
import type { ArtistStat, TimelinePoint, TopSongStats } from "../../src/types/Stats";

/**
 * Type-level regression tests that ensure our shared domain contracts keep the same shape.
 * `expectTypeOf` only runs at compile time, but Vitest surfaces drift like a normal failing test.
 */
describe("Song domain types", () => {
  it("Song describes the full song payload", () => {
    expectTypeOf<Song>().toEqualTypeOf<{
      id: string;
      title: string;
      artist: string;
      album: string;
      duration: string;
      genre: string;
      cover: string;
      year: number;
      audioUrl: string;
      favourite: boolean;
    }>();
  });

  it("Playlist contains metadata plus optional song summaries", () => {
    expectTypeOf<Playlist>().toEqualTypeOf<{
      id: string;
      name: string;
      songIds: string[];
      createdAt: string;
      songs?: { id: string; cover: string }[];
    }>();
  });
});

describe("Song filter/sort contracts", () => {
  it("SongFilterInput keeps optional search facets", () => {
    expectTypeOf<SongFilterInput>().toEqualTypeOf<{
      search?: string;
      genre?: string;
      artist?: string;
      genres?: string[];
      artists?: string[];
      year?: number;
    }>();
  });

  it("SongFilterOptions exposes artist + genre buckets", () => {
    expectTypeOf<SongFilterOptions>().toEqualTypeOf<{
      artists: { value: string; count: number }[];
      genres: { value: string; count: number }[];
    }>();
  });

  it("Sort enums only allow approved values", () => {
    expectTypeOf<SongSortMode>().toEqualTypeOf<"BEST_MATCH" | "TITLE_ASC">();
    expectTypeOf<SongSortField>().toEqualTypeOf<"TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR">();
  });
});

describe("Stats types", () => {
  it("TopSongStats, ArtistStat, and TimelinePoint stay aligned", () => {
    expectTypeOf<TopSongStats>().toEqualTypeOf<{
      id: string;
      title: string;
      artist: string;
      album?: string | null;
      cover?: string | null;
      year?: number | null;
      totalListenSec: number;
    }>();

    expectTypeOf<ArtistStat>().toEqualTypeOf<{
      artist: string;
      totalListenSec: number;
      cover?: string | null;
    }>();

    expectTypeOf<TimelinePoint>().toEqualTypeOf<{
      time: string;
      totalListenSec: number;
    }>();
  });
});
