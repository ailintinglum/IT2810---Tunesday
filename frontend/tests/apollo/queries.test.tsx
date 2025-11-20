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
  DELETE_PLAYLIST,
  REMOVE_SONG_FROM_PLAYLIST,
  LOG_PLAY,
  GET_PLAYLIST_BY_NAME,
  GET_SONG_FACETS,
  useMonthlyStats,
} from "@/apollo/queries";

/**
 * Comprehensive test suite for Apollo queries covering:
 * - Happy paths: query/mutation definitions, hook usage
 * - Error paths: error handling, null data
 * - Edge cases: various query configurations, fragment usage
 */
describe("GraphQL Queries and Mutations", () => {
  describe("Happy paths", () => {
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
        expect(GET_STATS.loc?.source.body).toContain("listeningTimelineToday");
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

      it("should have GET_SONG_FACETS query defined", () => {
        expect(GET_SONG_FACETS).toBeDefined();
        expect(GET_SONG_FACETS.loc?.source.body).toContain("query GetSongFacets");
        expect(GET_SONG_FACETS.loc?.source.body).toContain("songFacets");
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

      it("should have DELETE_PLAYLIST mutation defined", () => {
        expect(DELETE_PLAYLIST).toBeDefined();
        expect(DELETE_PLAYLIST.loc?.source.body).toContain("mutation DeletePlaylist");
        expect(DELETE_PLAYLIST.loc?.source.body).toContain("deletePlaylist");
      });

      it("should have REMOVE_SONG_FROM_PLAYLIST mutation defined", () => {
        expect(REMOVE_SONG_FROM_PLAYLIST).toBeDefined();
        expect(REMOVE_SONG_FROM_PLAYLIST.loc?.source.body).toContain("mutation RemoveSongFromPlaylist");
        expect(REMOVE_SONG_FROM_PLAYLIST.loc?.source.body).toContain("removeSongFromPlaylist");
      });
    });

    describe("useMonthlyStats Hook", () => {
      const mockStatsData = {
        topSongThisMonth: {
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
            artist: "Test Artist",
            totalListenSec: 7200,
            cover: "https://example.com/artist.jpg",
          },
        ],
        listeningTimelineToday: [
          {
            time: "2024-01-01T00:00:00Z",
            totalListenSec: 1800,
          },
        ],
      };

      // Helper to wrap hooks in a MockedProvider with given mocks
      const createWrapper = (mocks: unknown[]) => {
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
        expect(result.current.timeline).toEqual(mockStatsData.listeningTimelineToday);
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
  });

  describe("Error paths", () => {
    describe("useMonthlyStats Hook Error Handling", () => {
      const mockStatsData = {
        topSongThisMonth: {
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
            artist: "Test Artist",
            totalListenSec: 7200,
            cover: "https://example.com/artist.jpg",
          },
        ],
        listeningTimelineToday: [
          {
            time: "2024-01-01T00:00:00Z",
            totalListenSec: 1800,
          },
        ],
      };

      // Helper to wrap hooks in a MockedProvider with given mocks
      const createWrapper = (mocks: unknown[]) => {
        return function WrapperComponent({ children }: { children: ReactNode }) {
          const cache = new InMemoryCache();
          return (
            <MockedProvider mocks={mocks} cache={cache}>
              {children}
            </MockedProvider>
          );
        };
      };

      it("should handle null data gracefully", async () => {
        const mocks = [
          {
            request: { query: GET_STATS },
            result: {
              data: {
                topSongThisMonth: null,
                topArtistsThisMonth: null,
                listeningTimelineToday: null,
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
    });
  });

  describe("Edge cases", () => {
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

      it("GET_SONG_FACETS should accept proper variables", () => {
        const queryString = GET_SONG_FACETS.loc?.source.body || "";
        expect(queryString).toContain("$type: String!");
        expect(queryString).toContain("$search: String");
        expect(queryString).toContain("$artistNameSearch: String");
        expect(queryString).toContain("$artists: [String!]");
        expect(queryString).toContain("$genres: [String!]");
        expect(queryString).toContain("$year: Int");
        expect(queryString).toContain("$limit: Int");
      });

      it("DELETE_PLAYLIST should require id parameter", () => {
        const mutationString = DELETE_PLAYLIST.loc?.source.body || "";
        expect(mutationString).toContain("$id: ID!");
      });

      it("REMOVE_SONG_FROM_PLAYLIST should require playlistId and songId", () => {
        const mutationString = REMOVE_SONG_FROM_PLAYLIST.loc?.source.body || "";
        expect(mutationString).toContain("$playlistId: ID!");
        expect(mutationString).toContain("$songId: ID!");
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
        expect(queryString).toContain("listeningTimelineToday");
        expect(queryString).toContain("totalListenSec");
      });

      it("GET_SONG_FACETS should request artists and genres", () => {
        const queryString = GET_SONG_FACETS.loc?.source.body || "";
        expect(queryString).toContain("artists");
        expect(queryString).toContain("genres");
        expect(queryString).toContain("value");
        expect(queryString).toContain("count");
      });
    });
  });

  describe("Snapshots", () => {
    describe("Query and Mutation Snapshots", () => {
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

      it("matches snapshot for GET_SONG_FACETS query", () => {
        expect(GET_SONG_FACETS.loc?.source.body).toMatchSnapshot();
      });

      it("matches snapshot for DELETE_PLAYLIST mutation", () => {
        expect(DELETE_PLAYLIST.loc?.source.body).toMatchSnapshot();
      });

      it("matches snapshot for REMOVE_SONG_FROM_PLAYLIST mutation", () => {
        expect(REMOVE_SONG_FROM_PLAYLIST.loc?.source.body).toMatchSnapshot();
      });
    });
  });
});
