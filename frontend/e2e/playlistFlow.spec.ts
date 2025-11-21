import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

/**
 * PlaylistFlow E2E test suite ensures expected behaviour remains stable.
 *
 * Features
 * - Creates and deletes playlists
 * - Navigates to playlist page from my playlists
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 */
test.describe("Playlist management E2E", () => {
  test.describe("Happy paths", () => {
    test("creates and deletes playlists", async ({ page }) => {
      let playlists = [
        {
          id: "pl-1",
          name: "Deep Focus",
          songIds: [],
          createdAt: new Date().toISOString(),
        },
      ];

      const serialize = () =>
        playlists.map((pl) => ({
          ...pl,
          songs: pl.songIds.map((id) => ({ id, cover: "https://placehold.co/200x200" })),
        }));

      await setupGraphQLMocks(page, {
        GetPlaylists: () => ({
          data: {
            playlists: serialize(),
          },
        }),
        CreatePlaylist: ({ variables }) => {
          const name = (variables?.input as { name?: string })?.name ?? "Untitled";
          const newPlaylist = {
            id: `pl-${playlists.length + 1}`,
            name,
            songIds: [],
            createdAt: new Date().toISOString(),
          };
          playlists = [...playlists, newPlaylist];
          return {
            data: {
              createPlaylist: {
                ...newPlaylist,
                songs: [],
              },
            },
          };
        },
        DeletePlaylist: ({ variables }) => {
          const id = variables?.id as string;
          const removed = playlists.find((pl) => pl.id === id);
          playlists = playlists.filter((pl) => pl.id !== id);
          return {
            data: {
              deletePlaylist: removed
                ? { id: removed.id, name: removed.name }
                : { id, name: "Unknown" },
            },
          };
        },
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("playlists"));

      // Use more specific selector to avoid multiple matches
      const playlistButton = page.getByRole("button", { name: /go to playlist deep focus/i });
      await expect(playlistButton).toBeVisible();

      // Use main area to find the create button (not sidebar)
      const main = page.getByRole("main", { name: /my playlists/i });
      await main.getByRole("button", { name: /create playlist/i }).click();
      const nameInput = page.getByLabel("Input playlist name");
      await nameInput.fill("Deep Work");
      await page.getByRole("button", { name: "Add playlist" }).click();
      await expect(page.getByRole("button", { name: /go to playlist deep work/i })).toBeVisible();

      page.once("dialog", (dialog) => dialog.accept());
      // Use main area to find delete button (not sidebar) - reuse existing main variable
      await main.getByRole("button", { name: /delete playlist deep focus/i }).click();
      await expect(playlistButton).not.toBeVisible();
    });

    test("navigates to playlist page from my playlists", async ({ page }) => {
      const playlists = [
        {
          id: "pl-1",
          name: "My Playlist",
          songIds: ["song-1"],
          createdAt: new Date().toISOString(),
        },
      ];

      const serialize = () =>
        playlists.map((pl) => ({
          ...pl,
          songs: pl.songIds.map((id) => ({ id, cover: "https://placehold.co/200x200" })),
        }));

      await setupGraphQLMocks(page, {
        GetPlaylists: () => ({
          data: {
            playlists: serialize(),
          },
        }),
        GetPlaylistByName: ({ variables }) => {
          const name = variables?.name as string;
          const playlist = playlists.find((pl) => pl.name === name);
          if (!playlist) {
            return {
              data: {
                playlistByName: null,
              },
            };
          }
          return {
            data: {
              playlistByName: {
                ...playlist,
                songs: playlist.songIds.map((id) => ({
                  id,
                  title: `Song ${id}`,
                  artist: "Artist",
                  album: "Album",
                  duration: "200",
                  genre: "Pop",
                  cover: "https://placehold.co/200x200",
                  audioUrl: "",
                  favourite: false,
                })),
              },
            },
          };
        },
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("playlists"));
      const playlistButton = page.getByRole("button", { name: /go to playlist my playlist/i });
      await expect(playlistButton).toBeVisible();

      await playlistButton.click();
      // Wait for navigation and playlist to load - use exact match to avoid sidebar
      await expect(page.getByRole("heading", { name: "My Playlist", exact: true })).toBeVisible({
        timeout: 10000,
      });

      // Wait for songs to load - wait for the song list to appear
      await page.waitForSelector('ul:has-text("Song song-1")', { timeout: 15000 });

      // Wait for song to load - use first() to handle strict mode violation
      await expect(page.getByText("Song song-1").first()).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe("Edge cases", () => {
    test("handles empty playlist list", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("playlists"));
      // Use main area to avoid sidebar heading
      const main = page.getByRole("main", { name: /my playlists/i });
      await expect(main.getByRole("heading", { name: /my playlists/i })).toBeVisible();
      await expect(main.getByRole("button", { name: /create playlist/i })).toBeVisible();
    });

    test("handles playlist creation cancellation", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("playlists"));
      const main = page.getByRole("main", { name: /my playlists/i });
      await main.getByRole("button", { name: /create playlist/i }).click();
      await expect(page.getByLabel("Input playlist name")).toBeVisible();

      await page.getByRole("button", { name: /cancel/i }).click();
      await expect(page.getByLabel("Input playlist name")).not.toBeVisible();
    });

    test("handles delete confirmation rejection", async ({ page }) => {
      const playlists = [
        {
          id: "pl-1",
          name: "Test Playlist",
          songIds: [],
          createdAt: new Date().toISOString(),
        },
      ];

      const serialize = () =>
        playlists.map((pl) => ({
          ...pl,
          songs: pl.songIds.map((id) => ({ id, cover: "https://placehold.co/200x200" })),
        }));

      await setupGraphQLMocks(page, {
        GetPlaylists: () => ({
          data: {
            playlists: serialize(),
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("playlists"));
      // Use more specific selector
      const playlistButton = page.getByRole("button", { name: /go to playlist test playlist/i });
      await expect(playlistButton).toBeVisible();

      page.once("dialog", (dialog) => dialog.dismiss());
      // Use main area to find delete button (not sidebar)
      const main = page.getByRole("main", { name: /my playlists/i });
      await main.getByRole("button", { name: /delete playlist test playlist/i }).click();
      // Playlist should still be visible after dismissing
      await expect(playlistButton).toBeVisible();
    });
  });
});
