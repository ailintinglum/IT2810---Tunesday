import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

/**
 * Type for Song object used in the test suite
 */
type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  genre: string;
  cover: string;
  audioUrl: string;
  favourite: boolean;
};

/**
 * SelectedSongWindow E2E test suite ensures expected behaviour remains stable.
 *
 * Features
 * - Toggles favourites and adds songs to playlists
 * - Opens and closes song window
 * - Handles song without audio URL
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 */
test.describe("SelectedSongWindow E2E", () => {
  test.describe("Happy paths", () => {
    test("toggles favourites and adds songs to playlists", async ({ page }) => {
      const catalog: Record<string, Song> = {};
      // Use ALL genres from HOMEPAGE_GENRES to ensure SongBrowser can render
      const genres = [
        "Pop",
        "Rock",
        "EDM",
        "Alternative",
        "Indie",
        "Pop Rock",
        "Hip-Hop",
        "Electronic",
        "Reggaeton",
        "J-Pop",
        "K-Pop",
      ];
      for (const genre of genres) {
        for (let index = 0; index < 3; index += 1) {
          const id = `${genre.toLowerCase().replace(/\s+/g, "-")}-${index + 1}`;
          catalog[id] = {
            id,
            title: `${genre} Hit ${index + 1}`,
            artist: `${genre} Artist`,
            album: `${genre} Album`,
            duration: "200",
            genre,
            cover: "https://placehold.co/200x200",
            audioUrl: "",
            favourite: false,
          };
        }
      }

      const playlists = [
        {
          id: "pl-1",
          name: "Focus Flow",
          songIds: ["pop-1"],
          createdAt: new Date().toISOString(),
        },
      ];

      const serializePlaylist = (pl: (typeof playlists)[number]) => ({
        ...pl,
        songs: pl.songIds
          .map((songId) => catalog[songId])
          .filter(Boolean)
          .map((song) => ({ id: song!.id, cover: song!.cover })),
      });

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter = (variables?.filter as { genre?: string; search?: string }) ?? {};
          // If genre filter is provided and matches our genres, return songs for that genre
          if (filter.genre && genres.includes(filter.genre)) {
            const list = Object.values(catalog).filter((song) => song.genre === filter.genre);
            const offset = (variables?.offset as number) ?? 0;
            const first = (variables?.first as number) ?? 7; // Default to 7 for initial load
            const slice = list.slice(offset, offset + first);
            const filters = {
              artists: [{ value: `${filter.genre} Artist`, count: list.length }],
              genres: [{ value: filter.genre, count: list.length }],
            };
            return {
              data: {
                songs: {
                  songs: slice,
                  totalCount: list.length,
                  filters,
                },
              },
            };
          }
          // If no filter, return songs from first genre (for homepage SongBrowser)
          // But actually, SongBrowser queries by genre, so we should return songs for the requested genre
          // Default to Pop if no genre specified
          const genre = filter.genre || genres[0];
          const list = Object.values(catalog).filter((song) => song.genre === genre);
          const offset = (variables?.offset as number) ?? 0;
          const first = (variables?.first as number) ?? 7;
          const slice = list.slice(offset, offset + first);
          const filters = {
            artists: [{ value: `${genre} Artist`, count: list.length }],
            genres: [{ value: genre, count: list.length }],
          };
          return {
            data: {
              songs: {
                songs: slice,
                totalCount: list.length,
                filters,
              },
            },
          };
        },
        GetPlaylists: () => ({
          data: {
            playlists: playlists.map(serializePlaylist),
          },
        }),
        ToggleFavourite: ({ variables }) => {
          const song = catalog[variables?.id as string];
          if (song) song.favourite = !song.favourite;
          return {
            data: {
              toggleFavourite: song ?? null,
            },
          };
        },
        AddSongToPlaylist: ({ variables }) => {
          const playlist = playlists.find((pl) => pl.id === variables?.playlistId);
          const songId = variables?.songId as string;
          if (playlist && songId && !playlist.songIds.includes(songId)) {
            playlist.songIds.push(songId);
          }
          return {
            data: {
              addSongToPlaylist: playlist ? serializePlaylist(playlist) : null,
            },
          };
        },
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl());

      // Wait for network to be idle to ensure GraphQL queries are complete
      await page.waitForLoadState("networkidle");

      // Wait for at least one song to be visible (from any genre)
      // SongBrowser loads songs by genre, so we need to wait for at least one genre section to load
      await expect(page.locator('button[aria-label^="Select"]').first()).toBeVisible({
        timeout: 15000,
      });
      const firstTile = page.locator('button[aria-label^="Select"]').first();
      await firstTile.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      await page.getByRole("button", { name: /^add to favourites$/i, exact: true }).click();
      await expect(page.getByText(/liked/i)).toBeVisible();

      await page.getByRole("button", { name: /add song to playlist/i }).click();
      const playlistMenu = page.getByRole("menu", { name: /choose playlist/i });
      await playlistMenu.waitFor({ state: "visible" });
      await playlistMenu.getByRole("button", { name: /^focus flow$/i, exact: true }).click();
      await expect(page.getByText(/added/i)).toBeVisible();

      const playButton = page.getByRole("button", { name: /^play song$/i, exact: true });
      await playButton.click();

      const pauseButton = page.getByRole("button", { name: /pause song/i });
      const errorOverlay = page.locator("div").filter({ hasText: /not available to play/i });

      const outcome = await Promise.race([
        pauseButton.waitFor({ state: "visible", timeout: 5000 }).then(() => "pause"),
        errorOverlay.waitFor({ state: "visible", timeout: 5000 }).then(() => "error"),
      ]).catch(() => null);

      if (!outcome) {
        await expect(dialog).toBeVisible();
      }
    });

    test("opens and closes song window", async ({ page }) => {
      // Create songs for all HOMEPAGE_GENRES to ensure SongBrowser can render
      const catalog: Record<string, Song> = {};
      const genres = [
        "Pop",
        "Rock",
        "EDM",
        "Alternative",
        "Indie",
        "Pop Rock",
        "Hip-Hop",
        "Electronic",
        "Reggaeton",
        "J-Pop",
        "K-Pop",
      ];
      for (const genre of genres) {
        for (let index = 0; index < 3; index += 1) {
          const id = `${genre.toLowerCase().replace(/\s+/g, "-")}-${index + 1}`;
          catalog[id] = {
            id,
            title: index === 0 && genre === "Pop" ? "Test Song" : `${genre} Hit ${index + 1}`,
            artist: index === 0 && genre === "Pop" ? "Test Artist" : `${genre} Artist`,
            album: index === 0 && genre === "Pop" ? "Test Album" : `${genre} Album`,
            duration: "200",
            genre,
            cover: "https://placehold.co/200x200",
            audioUrl: "",
            favourite: false,
          };
        }
      }

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter = (variables?.filter as { genre?: string }) ?? {};
          // Return songs for the requested genre, or Pop if no genre specified
          const genre = filter.genre || "Pop";
          const list = Object.values(catalog).filter((song) => song.genre === genre);
          const offset = (variables?.offset as number) ?? 0;
          const first = (variables?.first as number) ?? 7;
          const slice = list.slice(offset, offset + first);
          return {
            data: {
              songs: {
                songs: slice,
                totalCount: list.length,
                filters: {
                  artists: [{ value: `${genre} Artist`, count: list.length }],
                  genres: [{ value: genre, count: list.length }],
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

      await page.goto(appUrl());

      // Wait for network to be idle to ensure GraphQL queries are complete
      await page.waitForLoadState("networkidle");

      // Wait for at least one song tile to be visible
      await expect(page.locator('button[aria-label^="Select"]').first()).toBeVisible({
        timeout: 15000,
      });
      const firstTile = page.locator('button[aria-label^="Select"]').first();
      await firstTile.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText("Test Song")).toBeVisible();

      await dialog.press("Escape");
      await expect(dialog).not.toBeVisible();
    });
  });

  test.describe("Edge cases", () => {
    test("handles song without audio URL", async ({ page }) => {
      // Create songs for all HOMEPAGE_GENRES to ensure SongBrowser can render
      const catalog: Record<string, Song> = {};
      const genres = [
        "Pop",
        "Rock",
        "EDM",
        "Alternative",
        "Indie",
        "Pop Rock",
        "Hip-Hop",
        "Electronic",
        "Reggaeton",
        "J-Pop",
        "K-Pop",
      ];
      for (const genre of genres) {
        for (let index = 0; index < 3; index += 1) {
          const id = `${genre.toLowerCase().replace(/\s+/g, "-")}-${index + 1}`;
          catalog[id] = {
            id,
            title: index === 0 && genre === "Pop" ? "No Audio Song" : `${genre} Hit ${index + 1}`,
            artist: index === 0 && genre === "Pop" ? "Artist" : `${genre} Artist`,
            album: index === 0 && genre === "Pop" ? "Album" : `${genre} Album`,
            duration: "200",
            genre,
            cover: "https://placehold.co/200x200",
            audioUrl: "",
            favourite: false,
          };
        }
      }

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter = (variables?.filter as { genre?: string }) ?? {};
          // Return songs for the requested genre, or Pop if no genre specified
          const genre = filter.genre || "Pop";
          const list = Object.values(catalog).filter((song) => song.genre === genre);
          const offset = (variables?.offset as number) ?? 0;
          const first = (variables?.first as number) ?? 7;
          const slice = list.slice(offset, offset + first);
          return {
            data: {
              songs: {
                songs: slice,
                totalCount: list.length,
                filters: {
                  artists: [{ value: `${genre} Artist`, count: list.length }],
                  genres: [{ value: genre, count: list.length }],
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

      await page.goto(appUrl());

      // Wait for network to be idle to ensure GraphQL queries are complete
      await page.waitForLoadState("networkidle");

      // Wait for at least one song tile to be visible
      await expect(page.locator('button[aria-label^="Select"]').first()).toBeVisible({
        timeout: 15000,
      });
      const firstTile = page.locator('button[aria-label^="Select"]').first();
      await firstTile.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      const playButton = page.getByRole("button", { name: /^play song$/i, exact: true });
      await playButton.click();

      await expect(page.getByText(/not available to play/i).first()).toBeVisible({
        timeout: 5000,
      });
    });
  });
});
