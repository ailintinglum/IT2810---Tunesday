import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

test.describe("PlaylistPage E2E", () => {
  test.describe("Happy paths", () => {
    test("displays random playlist with playback controls", async ({ page }) => {
      const songs = [
        {
          id: "song-1",
          title: "Song 1",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Pop",
          cover: "https://placehold.co/200x200",
          audioUrl: "https://example.com/audio1.mp3",
          favourite: false,
        },
        {
          id: "song-2",
          title: "Song 2",
          artist: "Artist 2",
          album: "Album 2",
          duration: "210",
          genre: "Rock",
          cover: "https://placehold.co/200x200",
          audioUrl: "https://example.com/audio2.mp3",
          favourite: false,
        },
      ];

      await setupGraphQLMocks(page, {
        GetSongs: () => ({
          data: {
            songs: {
              songs,
              totalCount: songs.length,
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

      await page.goto(appUrl("playlist"));

      await expect(page.getByRole("heading", { name: /random songs/i })).toBeVisible();
      
      // Wait for songs to load
      await expect(page.getByText("Song 1")).toBeVisible({ timeout: 10000 });
      await expect(page.getByText("Song 2")).toBeVisible();

      // Find play button - it should be in the playback controls section
      const playButton = page.getByRole("button", { name: /^play$/i }).first();
      await expect(playButton).toBeVisible();
    });

    test("displays custom playlist and removes song", async ({ page }) => {
      const playlistName = "My Custom Playlist";
      const songs = [
        {
          id: "song-1",
          title: "Song 1",
          artist: "Artist 1",
          album: "Album 1",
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
          album: "Album 2",
          duration: "210",
          genre: "Rock",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
      ];

      let playlistSongs = [...songs];

      await setupGraphQLMocks(page, {
        GetPlaylistByName: ({ variables }) => {
          const name = variables?.name as string;
          if (name === playlistName) {
            return {
              data: {
                playlistByName: {
                  id: "pl-1",
                  name: playlistName,
                  songs: playlistSongs,
                },
              },
            };
          }
          return {
            data: {
              playlistByName: null,
            },
          };
        },
        RemoveSongFromPlaylist: ({ variables }) => {
          const songId = variables?.songId as string;
          playlistSongs = playlistSongs.filter((s) => s.id !== songId);
          return {
            data: {
              removeSongFromPlaylist: {
                id: "pl-1",
                name: playlistName,
                songs: playlistSongs,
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

      await page.goto(appUrl(`playlist/custom/${encodeURIComponent(playlistName)}`));

      await expect(page.getByRole("heading", { name: new RegExp(playlistName, "i") })).toBeVisible();
      
      // Wait for songs to load
      await expect(page.getByText("Song 1")).toBeVisible({ timeout: 10000 });
      await expect(page.getByText("Song 2")).toBeVisible();

      // Find the remove button for the first song - it's in the same row
      const song1Row = page.locator('li:has-text("Song 1")');
      const removeButton = song1Row.getByRole("button", { name: /remove from playlist song 1/i });
      await removeButton.click();

      // Wait for refetch to complete
      await expect(page.getByText("Song 1")).not.toBeVisible({ timeout: 10000 });
      await expect(page.getByText("Song 2")).toBeVisible();
    });

    test("toggles shuffle mode", async ({ page }) => {
      const songs = [
        {
          id: "song-1",
          title: "Song 1",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Pop",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
      ];

      await setupGraphQLMocks(page, {
        GetSongs: () => ({
          data: {
            songs: {
              songs,
              totalCount: songs.length,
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

      await page.goto(appUrl("playlist"));

      const shuffleButton = page.getByRole("button", { name: /shuffle/i });
      await expect(shuffleButton).toHaveAttribute("aria-pressed", "false");

      await shuffleButton.click();
      await expect(shuffleButton).toHaveAttribute("aria-pressed", "true");
    });

    test("navigates between songs with skip buttons", async ({ page }) => {
      const songs = [
        {
          id: "song-1",
          title: "Song 1",
          artist: "Artist 1",
          album: "Album 1",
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
          album: "Album 2",
          duration: "210",
          genre: "Rock",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: false,
        },
      ];

      await setupGraphQLMocks(page, {
        GetSongs: () => ({
          data: {
            songs: {
              songs,
              totalCount: songs.length,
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

      await page.goto(appUrl("playlist"));

      // Wait for songs to load first
      await expect(page.getByText("Song 1")).toBeVisible({ timeout: 10000 });

      const playButton = page.getByRole("button", { name: /^play$/i }).first();
      await playButton.click();

      const nextButton = page.getByRole("button", { name: /next song/i });
      await nextButton.click();

      const previousButton = page.getByRole("button", { name: /previous song/i });
      await previousButton.click();
    });

    test("navigates back to home", async ({ page }) => {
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

      await page.goto(appUrl("playlist"));

      const homeButton = page.getByRole("button", { name: /go back to homepage/i });
      await homeButton.click();

      await expect(page).toHaveURL(new RegExp("/$"));
    });
  });

  test.describe("Edge cases", () => {
    test("handles empty playlist", async ({ page }) => {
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

      await page.goto(appUrl("playlist"));

      await expect(page.getByRole("heading", { name: /random songs/i })).toBeVisible();
    });

    test("handles non-existent custom playlist", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetPlaylistByName: () => ({
          data: {
            playlistByName: null,
          },
        }),
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("playlist/custom/Nonexistent"));

      await expect(page.getByRole("heading", { name: /nonexistent/i })).toBeVisible();
    });
  });
});

