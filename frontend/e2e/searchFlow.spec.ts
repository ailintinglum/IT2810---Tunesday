import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

/**
 * SearchFlow E2E test suite ensures expected behaviour remains stable.
 *
 * Features
 * - Paginates and toggles filters
 * - Searches with query parameter
 * - Handles empty search results
 * - Handles multiple filter selections
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 */
test.describe("Search results E2E", () => {
  test.describe("Happy paths", () => {
    test("paginates and toggles filters", async ({ page }) => {
      const songs = [
        {
          id: "lofi-1",
          title: "LoFi Sunrise",
          artist: "Nova Pulse",
          album: "Morning Blur",
          duration: "210",
          genre: "LoFi",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
        {
          id: "lofi-2",
          title: "Coding Breeze",
          artist: "Nova Pulse",
          album: "Night Desk",
          duration: "205",
          genre: "LoFi",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
        {
          id: "lofi-3",
          title: "Midnight Code",
          artist: "Eclipse Echo",
          album: "After Hours",
          duration: "198",
          genre: "LoFi",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
      ];

      const filters = {
        artists: [
          { value: "Nova Pulse", count: 2 },
          { value: "Eclipse Echo", count: 1 },
        ],
        genres: [{ value: "LoFi", count: songs.length }],
      };

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter =
            (variables?.filter as { search?: string; artists?: string[]; genres?: string[] }) ?? {};
          // Filter songs by search query if provided
          let filteredSongs = songs;
          if (filter.search) {
            const searchLower = filter.search.toLowerCase();
            filteredSongs = songs.filter(
              (s) =>
                s.title.toLowerCase().includes(searchLower) ||
                s.artist.toLowerCase().includes(searchLower) ||
                s.genre.toLowerCase().includes(searchLower),
            );
          }
          // Apply artist/genre filters if provided
          if (filter.artists && filter.artists.length > 0) {
            filteredSongs = filteredSongs.filter((s) => filter.artists!.includes(s.artist));
          }
          if (filter.genres && filter.genres.length > 0) {
            filteredSongs = filteredSongs.filter((s) => filter.genres!.includes(s.genre));
          }
          const offset = (variables?.offset as number) ?? 0;
          const first = (variables?.first as number) ?? (filteredSongs.length || 20);
          const slice = filteredSongs.slice(offset, offset + first);
          return {
            data: {
              songs: {
                songs: slice,
                totalCount: filteredSongs.length + 2,
                filters,
              },
            },
          };
        },
        GetPlaylists: () => ({
          data: {
            playlists: [
              {
                id: "pl-search",
                name: "Search Picks",
                songIds: [],
                createdAt: new Date().toISOString(),
                songs: [],
              },
            ],
          },
        }),
        GetSongFacets: () => ({
          data: {
            songFacets: filters,
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("search?q=lofi"));

      await expect(page.getByRole("heading", { name: /results for "lofi"/i })).toBeVisible();

      // Wait for loading to complete - wait for "Loading…" text to disappear
      await page.waitForFunction(() => !document.body.textContent?.includes("Loading…"), {
        timeout: 15000,
      });

      // Wait for the ul element to be present (song list container)
      await page.waitForSelector('ul[aria-label="Song table list"]', { timeout: 15000 });

      // Wait for songs to load - use role button with name containing song title
      await expect(page.getByRole("button", { name: /lofi sunrise/i }).first()).toBeVisible({
        timeout: 15000,
      });

      await page.getByRole("button", { name: /load more/i }).click();
      await expect(page.getByRole("button", { name: /midnight code/i }).first()).toBeVisible({
        timeout: 15000,
      });

      const artistToggle = page.getByRole("button", { name: /toggle artists filter section/i });
      await artistToggle.click();

      const artistCheckbox = page.getByRole("checkbox", { name: "Nova Pulse" });
      await artistCheckbox.check();
      const refreshFiltersButton = page.getByRole("button", { name: /refresh filters/i });
      await expect(refreshFiltersButton).toBeVisible();

      await refreshFiltersButton.click();
      await expect(artistCheckbox).not.toBeChecked();
    });

    test("searches with query parameter", async ({ page }) => {
      const songs = [
        {
          id: "search-1",
          title: "Search Result",
          artist: "Artist",
          album: "Album",
          duration: "200",
          genre: "Pop",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
      ];

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter = (variables?.filter as { search?: string }) ?? {};
          return {
            data: {
              songs: {
                songs: filter.search ? songs : [],
                totalCount: filter.search ? songs.length : 0,
                filters: {
                  artists: [],
                  genres: [],
                },
              },
            },
          };
        },
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("search?q=test"));
      await expect(page.getByRole("heading", { name: /results for/i })).toBeVisible();
    });
  });

  test.describe("Edge cases", () => {
    test("handles empty search results", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetSongs: () => ({
          data: {
            songs: {
              songs: [],
              totalCount: 0,
              filters: {
                artists: [],
                genres: [],
              },
            },
          },
        }),
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("search?q=nonexistent"));
      await expect(page.getByRole("heading", { name: /results for/i })).toBeVisible();
    });

    test("handles multiple filter selections", async ({ page }) => {
      const songs = [
        {
          id: "song-1",
          title: "Song 1",
          artist: "Artist 1",
          album: "Album",
          duration: "200",
          genre: "Pop",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
        {
          id: "song-2",
          title: "Song 2",
          artist: "Artist 2",
          album: "Album",
          duration: "200",
          genre: "Rock",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
      ];

      const filters = {
        artists: [
          { value: "Artist 1", count: 1 },
          { value: "Artist 2", count: 1 },
        ],
        genres: [
          { value: "Pop", count: 1 },
          { value: "Rock", count: 1 },
        ],
      };

      await setupGraphQLMocks(page, {
        GetSongs: () => ({
          data: {
            songs: {
              songs,
              totalCount: songs.length,
              filters,
            },
          },
        }),
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("search?q=test"));

      const artistToggle = page.getByRole("button", { name: /toggle artists filter section/i });
      await artistToggle.click();

      const artist1Checkbox = page.getByRole("checkbox", { name: "Artist 1" });
      const artist2Checkbox = page.getByRole("checkbox", { name: "Artist 2" });

      await artist1Checkbox.check();
      await artist2Checkbox.check();

      await expect(artist1Checkbox).toBeChecked();
      await expect(artist2Checkbox).toBeChecked();
    });
  });
});
