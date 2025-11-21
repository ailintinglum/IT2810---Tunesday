import { describe, it, expectTypeOf, expect } from "vitest";
import type { Song } from "@/types/Song";
import type { Playlist } from "@/types/Playlist";
import type {
  SongFilterInput,
  SongFilterOptions,
  SongSortField,
  SongSortMode,
  SongSortInput,
  FilterOption,
} from "@/types/SongFilters";
import type { ArtistStat, TimelinePoint, TopSongStats } from "@/types/Stats";

/**
 * Comprehensive test suite for domain types covering:
 * - Type-level regression tests using expectTypeOf
 * - Runtime validation tests for type contracts
 * - Edge cases and boundary conditions
 */
describe("Domain Types", () => {
  describe("Song domain types", () => {
    it("Song describes the full song payload with all required fields", () => {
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

    it("Song type has correct field types", () => {
      expectTypeOf<Song["id"]>().toBeString();
      expectTypeOf<Song["title"]>().toBeString();
      expectTypeOf<Song["artist"]>().toBeString();
      expectTypeOf<Song["album"]>().toBeString();
      expectTypeOf<Song["duration"]>().toBeString();
      expectTypeOf<Song["genre"]>().toBeString();
      expectTypeOf<Song["cover"]>().toBeString();
      expectTypeOf<Song["year"]>().toBeNumber();
      expectTypeOf<Song["audioUrl"]>().toBeString();
      expectTypeOf<Song["favourite"]>().toBeBoolean();
    });

    it("validates Song type with runtime example", () => {
      const validSong: Song = {
        id: "1",
        title: "Test Song",
        artist: "Test Artist",
        album: "Test Album",
        duration: "3:30",
        genre: "Pop",
        cover: "cover.jpg",
        year: 2023,
        audioUrl: "/audio.mp3",
        favourite: false,
      };

      expect(validSong).toHaveProperty("id");
      expect(validSong).toHaveProperty("title");
      expect(validSong).toHaveProperty("artist");
      expect(validSong).toHaveProperty("album");
      expect(validSong).toHaveProperty("duration");
      expect(validSong).toHaveProperty("genre");
      expect(validSong).toHaveProperty("cover");
      expect(validSong).toHaveProperty("year");
      expect(validSong).toHaveProperty("audioUrl");
      expect(validSong).toHaveProperty("favourite");
      expect(typeof validSong.id).toBe("string");
      expect(typeof validSong.year).toBe("number");
      expect(typeof validSong.favourite).toBe("boolean");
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

    it("Playlist type has correct field types", () => {
      expectTypeOf<Playlist["id"]>().toBeString();
      expectTypeOf<Playlist["name"]>().toBeString();
      expectTypeOf<Playlist["songIds"]>().toBeArray();
      expectTypeOf<Playlist["songIds"][number]>().toBeString();
      expectTypeOf<Playlist["createdAt"]>().toBeString();
      expectTypeOf<Playlist["songs"]>().toEqualTypeOf<
        { id: string; cover: string }[] | undefined
      >();
    });

    it("validates Playlist type with runtime examples", () => {
      const playlistWithoutSongs: Playlist = {
        id: "1",
        name: "Test Playlist",
        songIds: ["song1", "song2"],
        createdAt: "2023-01-01",
      };

      const playlistWithSongs: Playlist = {
        id: "2",
        name: "Test Playlist 2",
        songIds: ["song1"],
        createdAt: "2023-01-01",
        songs: [{ id: "song1", cover: "cover.jpg" }],
      };

      expect(playlistWithoutSongs).toHaveProperty("id");
      expect(playlistWithoutSongs).toHaveProperty("name");
      expect(playlistWithoutSongs).toHaveProperty("songIds");
      expect(playlistWithoutSongs).toHaveProperty("createdAt");
      expect(playlistWithoutSongs.songs).toBeUndefined();

      expect(playlistWithSongs.songs).toBeDefined();
      expect(Array.isArray(playlistWithSongs.songs)).toBe(true);
      if (playlistWithSongs.songs) {
        expect(playlistWithSongs.songs[0]).toHaveProperty("id");
        expect(playlistWithSongs.songs[0]).toHaveProperty("cover");
      }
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

    it("SongFilterInput has all fields as optional", () => {
      expectTypeOf<SongFilterInput["search"]>().toEqualTypeOf<string | undefined>();
      expectTypeOf<SongFilterInput["genre"]>().toEqualTypeOf<string | undefined>();
      expectTypeOf<SongFilterInput["artist"]>().toEqualTypeOf<string | undefined>();
      expectTypeOf<SongFilterInput["genres"]>().toEqualTypeOf<string[] | undefined>();
      expectTypeOf<SongFilterInput["artists"]>().toEqualTypeOf<string[] | undefined>();
      expectTypeOf<SongFilterInput["year"]>().toEqualTypeOf<number | undefined>();
    });

    it("validates SongFilterInput with runtime examples", () => {
      const emptyFilter: SongFilterInput = {};
      const fullFilter: SongFilterInput = {
        search: "test",
        genre: "Pop",
        artist: "Artist",
        genres: ["Pop", "Rock"],
        artists: ["Artist 1", "Artist 2"],
        year: 2023,
      };

      expect(emptyFilter).toEqual({});
      expect(fullFilter).toHaveProperty("search");
      expect(fullFilter).toHaveProperty("genre");
      expect(fullFilter).toHaveProperty("artist");
      expect(fullFilter).toHaveProperty("genres");
      expect(fullFilter).toHaveProperty("artists");
      expect(fullFilter).toHaveProperty("year");
      expect(Array.isArray(fullFilter.genres)).toBe(true);
      expect(Array.isArray(fullFilter.artists)).toBe(true);
    });

    it("SongFilterOptions exposes artist + genre buckets with year", () => {
      expectTypeOf<SongFilterOptions>().toEqualTypeOf<{
        year: number | undefined;
        artists: { value: string; count: number }[];
        genres: { value: string; count: number }[];
      }>();
    });

    it("SongFilterOptions has correct field types", () => {
      expectTypeOf<SongFilterOptions["year"]>().toEqualTypeOf<number | undefined>();
      expectTypeOf<SongFilterOptions["artists"]>().toBeArray();
      expectTypeOf<SongFilterOptions["genres"]>().toBeArray();
      expectTypeOf<SongFilterOptions["artists"][number]>().toEqualTypeOf<{
        value: string;
        count: number;
      }>();
      expectTypeOf<SongFilterOptions["genres"][number]>().toEqualTypeOf<{
        value: string;
        count: number;
      }>();
    });

    it("validates SongFilterOptions with runtime example", () => {
      const filterOptions: SongFilterOptions = {
        year: 2023,
        artists: [
          { value: "Artist 1", count: 10 },
          { value: "Artist 2", count: 5 },
        ],
        genres: [{ value: "Pop", count: 15 }],
      };

      expect(filterOptions).toHaveProperty("year");
      expect(filterOptions).toHaveProperty("artists");
      expect(filterOptions).toHaveProperty("genres");
      expect(Array.isArray(filterOptions.artists)).toBe(true);
      expect(Array.isArray(filterOptions.genres)).toBe(true);
      expect(filterOptions.artists[0]).toHaveProperty("value");
      expect(filterOptions.artists[0]).toHaveProperty("count");
    });

    it("FilterOption has correct structure", () => {
      expectTypeOf<FilterOption>().toEqualTypeOf<{
        value: string;
        count: number;
      }>();
      expectTypeOf<FilterOption["value"]>().toBeString();
      expectTypeOf<FilterOption["count"]>().toBeNumber();
    });

    it("validates FilterOption with runtime example", () => {
      const filterOption: FilterOption = {
        value: "Test Value",
        count: 42,
      };

      expect(filterOption).toHaveProperty("value");
      expect(filterOption).toHaveProperty("count");
      expect(typeof filterOption.value).toBe("string");
      expect(typeof filterOption.count).toBe("number");
    });

    it("SongSortInput has correct structure", () => {
      expectTypeOf<SongSortInput>().toEqualTypeOf<{
        field?: SongSortField;
        order?: "ASC" | "DESC";
      }>();
      expectTypeOf<SongSortInput["field"]>().toEqualTypeOf<SongSortField | undefined>();
      expectTypeOf<SongSortInput["order"]>().toEqualTypeOf<"ASC" | "DESC" | undefined>();
    });

    it("validates SongSortInput with runtime examples", () => {
      const sortInput1: SongSortInput = {
        field: "TITLE",
        order: "ASC",
      };

      const sortInput2: SongSortInput = {};

      expect(sortInput1).toHaveProperty("field");
      expect(sortInput1).toHaveProperty("order");
      expect(sortInput2).toEqual({});
    });

    it("Sort enums only allow approved values", () => {
      expectTypeOf<SongSortMode>().toEqualTypeOf<"DEFAULT" | "ALPHABETICAL">();
      expectTypeOf<SongSortField>().toEqualTypeOf<
        "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR"
      >();
    });

    it("validates SongSortMode values", () => {
      const mode1: SongSortMode = "DEFAULT";
      const mode2: SongSortMode = "ALPHABETICAL";

      expect(mode1).toBe("DEFAULT");
      expect(mode2).toBe("ALPHABETICAL");
    });

    it("validates SongSortField values", () => {
      const fields: SongSortField[] = ["TITLE", "ARTIST", "ALBUM", "GENRE", "YEAR"];

      fields.forEach((field) => {
        expect(["TITLE", "ARTIST", "ALBUM", "GENRE", "YEAR"]).toContain(field);
      });
    });
  });

  describe("Stats types", () => {
    it("TopSongStats has correct structure with optional fields", () => {
      expectTypeOf<TopSongStats>().toEqualTypeOf<{
        id: string;
        title: string;
        artist: string;
        album?: string | null;
        cover?: string | null;
        year?: number | null;
        totalListenSec: number;
      }>();
    });

    it("TopSongStats has correct field types", () => {
      expectTypeOf<TopSongStats["id"]>().toBeString();
      expectTypeOf<TopSongStats["title"]>().toBeString();
      expectTypeOf<TopSongStats["artist"]>().toBeString();
      expectTypeOf<TopSongStats["album"]>().toEqualTypeOf<string | null | undefined>();
      expectTypeOf<TopSongStats["cover"]>().toEqualTypeOf<string | null | undefined>();
      expectTypeOf<TopSongStats["year"]>().toEqualTypeOf<number | null | undefined>();
      expectTypeOf<TopSongStats["totalListenSec"]>().toBeNumber();
    });

    it("validates TopSongStats with runtime examples", () => {
      const topSongWithAllFields: TopSongStats = {
        id: "1",
        title: "Top Song",
        artist: "Top Artist",
        album: "Top Album",
        cover: "cover.jpg",
        year: 2023,
        totalListenSec: 3600,
      };

      const topSongMinimal: TopSongStats = {
        id: "2",
        title: "Song 2",
        artist: "Artist 2",
        totalListenSec: 1800,
      };

      expect(topSongWithAllFields).toHaveProperty("id");
      expect(topSongWithAllFields).toHaveProperty("title");
      expect(topSongWithAllFields).toHaveProperty("artist");
      expect(topSongWithAllFields).toHaveProperty("totalListenSec");
      expect(typeof topSongWithAllFields.totalListenSec).toBe("number");

      expect(topSongMinimal).toHaveProperty("id");
      expect(topSongMinimal).toHaveProperty("title");
      expect(topSongMinimal).toHaveProperty("artist");
      expect(topSongMinimal).toHaveProperty("totalListenSec");
    });

    it("ArtistStat has correct structure", () => {
      expectTypeOf<ArtistStat>().toEqualTypeOf<{
        artist: string;
        totalListenSec: number;
        cover?: string | null;
      }>();
    });

    it("ArtistStat has correct field types", () => {
      expectTypeOf<ArtistStat["artist"]>().toBeString();
      expectTypeOf<ArtistStat["totalListenSec"]>().toBeNumber();
      expectTypeOf<ArtistStat["cover"]>().toEqualTypeOf<string | null | undefined>();
    });

    it("validates ArtistStat with runtime examples", () => {
      const artistWithCover: ArtistStat = {
        artist: "Artist 1",
        totalListenSec: 5000,
        cover: "cover.jpg",
      };

      const artistWithoutCover: ArtistStat = {
        artist: "Artist 2",
        totalListenSec: 3000,
      };

      expect(artistWithCover).toHaveProperty("artist");
      expect(artistWithCover).toHaveProperty("totalListenSec");
      expect(typeof artistWithCover.artist).toBe("string");
      expect(typeof artistWithCover.totalListenSec).toBe("number");

      expect(artistWithoutCover).toHaveProperty("artist");
      expect(artistWithoutCover).toHaveProperty("totalListenSec");
      expect(artistWithoutCover.cover).toBeUndefined();
    });

    it("TimelinePoint has correct structure", () => {
      expectTypeOf<TimelinePoint>().toEqualTypeOf<{
        time: string;
        totalListenSec: number;
      }>();
    });

    it("TimelinePoint has correct field types", () => {
      expectTypeOf<TimelinePoint["time"]>().toBeString();
      expectTypeOf<TimelinePoint["totalListenSec"]>().toBeNumber();
    });

    it("validates TimelinePoint with runtime example", () => {
      const timelinePoint: TimelinePoint = {
        time: "2023-01-01T00:00:00Z",
        totalListenSec: 1200,
      };

      expect(timelinePoint).toHaveProperty("time");
      expect(timelinePoint).toHaveProperty("totalListenSec");
      expect(typeof timelinePoint.time).toBe("string");
      expect(typeof timelinePoint.totalListenSec).toBe("number");
    });

    it("validates all stats types together", () => {
      const topSong: TopSongStats = {
        id: "1",
        title: "Song",
        artist: "Artist",
        totalListenSec: 1000,
      };

      const artist: ArtistStat = {
        artist: "Artist",
        totalListenSec: 500,
      };

      const timeline: TimelinePoint = {
        time: "2023-01-01T00:00:00Z",
        totalListenSec: 200,
      };

      expect(topSong).toBeDefined();
      expect(artist).toBeDefined();
      expect(timeline).toBeDefined();
    });
  });

  describe("Edge cases", () => {
    it("handles empty arrays in Playlist songIds", () => {
      const emptyPlaylist: Playlist = {
        id: "1",
        name: "Empty",
        songIds: [],
        createdAt: "2023-01-01",
      };

      expect(Array.isArray(emptyPlaylist.songIds)).toBe(true);
      expect(emptyPlaylist.songIds.length).toBe(0);
    });

    it("handles empty arrays in SongFilterOptions", () => {
      const emptyOptions: SongFilterOptions = {
        year: undefined,
        artists: [],
        genres: [],
      };

      expect(Array.isArray(emptyOptions.artists)).toBe(true);
      expect(Array.isArray(emptyOptions.genres)).toBe(true);
      expect(emptyOptions.artists.length).toBe(0);
      expect(emptyOptions.genres.length).toBe(0);
    });

    it("handles null values in optional fields", () => {
      const topSongWithNulls: TopSongStats = {
        id: "1",
        title: "Song",
        artist: "Artist",
        album: null,
        cover: null,
        year: null,
        totalListenSec: 1000,
      };

      expect(topSongWithNulls.album).toBeNull();
      expect(topSongWithNulls.cover).toBeNull();
      expect(topSongWithNulls.year).toBeNull();
    });

    it("handles undefined values in optional fields", () => {
      const topSongUndefined: TopSongStats = {
        id: "1",
        title: "Song",
        artist: "Artist",
        totalListenSec: 1000,
      };

      expect(topSongUndefined.album).toBeUndefined();
      expect(topSongUndefined.cover).toBeUndefined();
      expect(topSongUndefined.year).toBeUndefined();
    });

    it("handles zero count in FilterOption", () => {
      const zeroCount: FilterOption = {
        value: "Test",
        count: 0,
      };

      expect(zeroCount.count).toBe(0);
      expect(typeof zeroCount.count).toBe("number");
    });

    it("handles negative year in SongFilterInput", () => {
      const filterWithNegativeYear: SongFilterInput = {
        year: -1,
      };

      expect(filterWithNegativeYear.year).toBe(-1);
    });

    it("handles empty strings in required string fields", () => {
      const songWithEmptyStrings: Song = {
        id: "",
        title: "",
        artist: "",
        album: "",
        duration: "",
        genre: "",
        cover: "",
        year: 0,
        audioUrl: "",
        favourite: false,
      };

      expect(songWithEmptyStrings.id).toBe("");
      expect(songWithEmptyStrings.title).toBe("");
    });
  });
});
