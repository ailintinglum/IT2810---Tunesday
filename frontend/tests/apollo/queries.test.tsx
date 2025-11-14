import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing";
import { InMemoryCache } from "@apollo/client";
import type { ReactNode } from "react";
import {
  SONG_FRAGMENT,
  GET_SONGS,
  GET_FAVOURITES,
  GET_STATS,
  TOGGLE_FAVOURITE,
  GET_PLAYLISTS,
  CREATE_PLAYLIST,
  ADD_SONG_TO_PLAYLIST,
  LOG_PLAY,
  GET_PLAYLIST_BY_NAME,
  useMonthlyStats,
} from "../../src/apollo/queries";

/**
 * This tests test:
 * GraphQL queries,
 * mutations, and
 * useMonthlyStats hook.
 */

describe("GraphQL Queries and Mutations", () => {
  // (No console suppression here — keep tests noisy so we can see
  // any Apollo informational messages in CI/local runs.)
  describe("Query Definitions", () => {
    it("should have SONG_FRAGMENT defined", () => {
      expect(SONG_FRAGMENT).toBeDefined();
      expect(SONG_FRAGMENT.loc?.source.body).toContain("fragment SongFields");
    });

    it("should have GET_SONGS query defined", () => {
      expect(GET_SONGS).toBeDefined();
      expect(GET_SONGS.loc?.source.body).toContain("query GetSongs");
      expect(GET_SONGS.loc?.source.body).toContain("SongFields");
    });

    it("should have GET_FAVOURITES query defined", () => {
      expect(GET_FAVOURITES).toBeDefined();
      expect(GET_FAVOURITES.loc?.source.body).toContain("query GetFavourites");
      expect(GET_FAVOURITES.loc?.source.body).toContain("favouriteSongs");
    });

    it("should have GET_STATS query defined", () => {
      expect(GET_STATS).toBeDefined();
      expect(GET_STATS.loc?.source.body).toContain("query GetStats");
      expect(GET_STATS.loc?.source.body).toContain("topSongThisMonth");
      expect(GET_STATS.loc?.source.body).toContain("topArtistsThisMonth");
      expect(GET_STATS.loc?.source.body).toContain("listeningTimelineThisMonth");
    });

    it("should have GET_PLAYLISTS query defined", () => {
      expect(GET_PLAYLISTS).toBeDefined();
      expect(GET_PLAYLISTS.loc?.source.body).toContain("query GetPlaylists");
      expect(GET_PLAYLISTS.loc?.source.body).toContain("playlists");
    });

    it("should have GET_PLAYLIST_BY_NAME query defined", () => {
      expect(GET_PLAYLIST_BY_NAME).toBeDefined();
      expect(GET_PLAYLIST_BY_NAME.loc?.source.body).toContain("query GetPlaylistByName");
      expect(GET_PLAYLIST_BY_NAME.loc?.source.body).toContain("playlistByName");
    });
  });

  describe("Mutation Definitions", () => {
    it("should have TOGGLE_FAVOURITE mutation defined", () => {
      expect(TOGGLE_FAVOURITE).toBeDefined();
      expect(TOGGLE_FAVOURITE.loc?.source.body).toContain("mutation ToggleFavourite");
      expect(TOGGLE_FAVOURITE.loc?.source.body).toContain("toggleFavourite");
    });

    it("should have CREATE_PLAYLIST mutation defined", () => {
      expect(CREATE_PLAYLIST).toBeDefined();
      expect(CREATE_PLAYLIST.loc?.source.body).toContain("mutation CreatePlaylist");
      expect(CREATE_PLAYLIST.loc?.source.body).toContain("createPlaylist");
    });

    it("should have ADD_SONG_TO_PLAYLIST mutation defined", () => {
      expect(ADD_SONG_TO_PLAYLIST).toBeDefined();
      expect(ADD_SONG_TO_PLAYLIST.loc?.source.body).toContain("mutation AddSongToPlaylist");
      expect(ADD_SONG_TO_PLAYLIST.loc?.source.body).toContain("addSongToPlaylist");
    });

    it("should have LOG_PLAY mutation defined", () => {
      expect(LOG_PLAY).toBeDefined();
      expect(LOG_PLAY.loc?.source.body).toContain("mutation LogPlay");
      expect(LOG_PLAY.loc?.source.body).toContain("logPlay");
    });
  });

  describe("Snapshot Tests", () => {
    it("matches snapshot for SONG_FRAGMENT", () => {
      expect(SONG_FRAGMENT.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for GET_SONGS query", () => {
      expect(GET_SONGS.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for GET_FAVOURITES query", () => {
      expect(GET_FAVOURITES.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for GET_STATS query", () => {
      expect(GET_STATS.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for TOGGLE_FAVOURITE mutation", () => {
      expect(TOGGLE_FAVOURITE.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for GET_PLAYLISTS query", () => {
      expect(GET_PLAYLISTS.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for CREATE_PLAYLIST mutation", () => {
      expect(CREATE_PLAYLIST.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for ADD_SONG_TO_PLAYLIST mutation", () => {
      expect(ADD_SONG_TO_PLAYLIST.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for LOG_PLAY mutation", () => {
      expect(LOG_PLAY.loc?.source.body).toMatchSnapshot();
    });

    it("matches snapshot for GET_PLAYLIST_BY_NAME query", () => {
      expect(GET_PLAYLIST_BY_NAME.loc?.source.body).toMatchSnapshot();
    });
  });

  describe("useMonthlyStats Hook", () => {
    const mockStatsData = {
      topSongThisMonth: {
        __typename: "Song",
        id: "1",
        title: "Test Song",
        artist: "Test Artist",
        album: "Test Album",
        cover: "https://example.com/cover.jpg",
        year: 2024,
        totalListenSec: 3600,
      },
      topArtistsThisMonth: [
        {
          __typename: "TopArtist",
          artist: "Test Artist",
          totalListenSec: 7200,
          cover: "https://example.com/artist.jpg",
        },
      ],
      listeningTimelineThisMonth: [
        {
          __typename: "TimelinePoint",
          time: "2024-01-01T00:00:00Z",
          totalListenSec: 1800,
        },
      ],
    };

    // Helper to wrap hooks in a MockedProvider with given mocks
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const createWrapper = (mocks: any[]) => {
      return function WrapperComponent({ children }: { children: ReactNode }) {
        const cache = new InMemoryCache();
        return (
          <MockedProvider mocks={mocks} cache={cache}>
            {children}
          </MockedProvider>
        );
      };
    };

    it("should return loading state initially", () => {
      const mocks = [
        {
          request: { query: GET_STATS },
          result: { data: mockStatsData },
        },
      ];

      const { result } = renderHook(() => useMonthlyStats(), {
        wrapper: createWrapper(mocks),
      });

      expect(result.current.loading).toBe(true);
      expect(result.current.topSong).toBeNull();
      expect(result.current.topArtists).toEqual([]);
      expect(result.current.timeline).toEqual([]);
    });

    it("should return data after loading", async () => {
      const mocks = [
        {
          request: { query: GET_STATS },
          result: { data: mockStatsData },
        },
      ];

      const { result } = renderHook(() => useMonthlyStats(), {
        wrapper: createWrapper(mocks),
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.topSong).toEqual(mockStatsData.topSongThisMonth);
      expect(result.current.topArtists).toEqual(mockStatsData.topArtistsThisMonth);
      expect(result.current.timeline).toEqual(mockStatsData.listeningTimelineThisMonth);
    });

    it("should handle null data gracefully", async () => {
      const mocks = [
        {
          request: { query: GET_STATS },
          result: {
            data: {
              topSongThisMonth: null,
              topArtistsThisMonth: null,
              listeningTimelineThisMonth: null,
            },
          },
        },
      ];

      const { result } = renderHook(() => useMonthlyStats(), {
        wrapper: createWrapper(mocks),
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.topSong).toBeNull();
      expect(result.current.topArtists).toEqual([]);
      expect(result.current.timeline).toEqual([]);
    });

    it("should handle errors", async () => {
      const mocks = [
        {
          request: { query: GET_STATS },
          error: new Error("Network error"),
        },
      ];

      const { result } = renderHook(() => useMonthlyStats(), {
        wrapper: createWrapper(mocks),
      });

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
      });

      expect(result.current.topSong).toBeNull();
      expect(result.current.topArtists).toEqual([]);
      expect(result.current.timeline).toEqual([]);
    });

    it("matches snapshot for hook return value structure", async () => {
      const mocks = [
        {
          request: { query: GET_STATS },
          result: { data: mockStatsData },
        },
      ];

      const { result } = renderHook(() => useMonthlyStats(), {
        wrapper: createWrapper(mocks),
      });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const snapshotData = {
        topSong: result.current.topSong,
        topArtists: result.current.topArtists,
        timeline: result.current.timeline,
        hasError: !!result.current.error,
      };

      expect(snapshotData).toMatchSnapshot();
    });
  });

  // Checks that queries and mutations declare the expected variables
  describe("Query Variables and Parameters", () => {
    it("GET_SONGS should accept proper variables", () => {
      const queryString = GET_SONGS.loc?.source.body || "";

      expect(queryString).toContain("$first: Int");
      expect(queryString).toContain("$offset: Int");
      expect(queryString).toContain("$filter: FilterInput");
      expect(queryString).toContain("$sort: SortInput");
      expect(queryString).toContain("$sortMode: SongSortMode");
    });

    it("TOGGLE_FAVOURITE should require id parameter", () => {
      const mutationString = TOGGLE_FAVOURITE.loc?.source.body || "";
      expect(mutationString).toContain("$id: ID!");
    });

    it("CREATE_PLAYLIST should require input parameter", () => {
      const mutationString = CREATE_PLAYLIST.loc?.source.body || "";
      expect(mutationString).toContain("$input: CreatePlaylistInput!");
    });

    it("ADD_SONG_TO_PLAYLIST should require playlistId and songId", () => {
      const mutationString = ADD_SONG_TO_PLAYLIST.loc?.source.body || "";
      expect(mutationString).toContain("$playlistId: ID!");
      expect(mutationString).toContain("$songId: ID!");
    });

    it("LOG_PLAY should require songId and durationSec", () => {
      const mutationString = LOG_PLAY.loc?.source.body || "";
      expect(mutationString).toContain("$songId: ID!");
      expect(mutationString).toContain("$durationSec: Int!");
    });

    it("GET_PLAYLIST_BY_NAME should require name parameter", () => {
      const queryString = GET_PLAYLIST_BY_NAME.loc?.source.body || "";
      expect(queryString).toContain("$name: String!");
    });
  });

  describe("Fragment Usage", () => {
    it("GET_SONGS should use SONG_FRAGMENT", () => {
      const queryString = GET_SONGS.loc?.source.body || "";
      expect(queryString).toContain("...SongFields");
    });

    it("GET_FAVOURITES should use SONG_FRAGMENT", () => {
      const queryString = GET_FAVOURITES.loc?.source.body || "";
      expect(queryString).toContain("...SongFields");
    });

    it("TOGGLE_FAVOURITE should use SONG_FRAGMENT", () => {
      const mutationString = TOGGLE_FAVOURITE.loc?.source.body || "";
      expect(mutationString).toContain("...SongFields");
    });
  });

  describe("Return Fields", () => {
    it("GET_SONGS should request songs, totalCount, and filters", () => {
      const queryString = GET_SONGS.loc?.source.body || "";

      expect(queryString).toContain("songs");
      expect(queryString).toContain("totalCount");
      expect(queryString).toContain("filters");
      expect(queryString).toContain("artists");
      expect(queryString).toContain("genres");
    });

    it("GET_PLAYLISTS should request all playlist fields", () => {
      const queryString = GET_PLAYLISTS.loc?.source.body || "";

      expect(queryString).toContain("id");
      expect(queryString).toContain("name");
      expect(queryString).toContain("songIds");
      expect(queryString).toContain("createdAt");
      expect(queryString).toContain("songs");
    });

    it("GET_STATS should request all stats fields", () => {
      const queryString = GET_STATS.loc?.source.body || "";

      expect(queryString).toContain("topSongThisMonth");
      expect(queryString).toContain("topArtistsThisMonth");
      expect(queryString).toContain("listeningTimelineThisMonth");
      expect(queryString).toContain("totalListenSec");
    });
  });
});
