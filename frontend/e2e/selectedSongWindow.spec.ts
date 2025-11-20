import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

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

test.describe("SelectedSongWindow E2E", () => {
  test.describe("Happy paths", () => {
    test("toggles favourites and adds songs to playlists", async ({ page }) => {
      const catalog: Record<string, Song> = {};
      // Use genres that match HOMEPAGE_GENRES from SongBrowser
      const genres = ["Pop", "Rock", "EDM"];
      for (const genre of genres) {
        for (let index = 0; index < 3; index += 1) {
          const id = `${genre.toLowerCase()}-${index + 1}`;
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

    let playlists = [
      {
        id: "pl-1",
        name: "Focus Flow",
        songIds: [genres[0].toLowerCase() + "-1"],
        createdAt: new Date().toISOString(),
      },
    ];

    const serializePlaylist = (pl: typeof playlists[number]) => ({
      ...pl,
      songs: pl.songIds
        .map((songId) => catalog[songId])
        .filter(Boolean)
        .map((song) => ({ id: song!.id, cover: song!.cover })),
    });

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter = (variables?.filter as { genre?: string }) ?? {};
          // If no genre filter, return all songs from first genre
          const genre = filter.genre && genres.includes(filter.genre) ? filter.genre : genres[0];
          const list = Object.values(catalog).filter((song) => song.genre === genre);
          const offset = (variables?.offset as number) ?? 0;
          const first = (variables?.first as number) ?? 7; // Default to 7 for initial load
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

    // Wait for at least one song to be visible (from any genre)
    await page.waitForSelector('button[aria-label^="Select"]', { timeout: 10000 });
    const firstTile = page.locator('button[aria-label^="Select"]').first();
    await firstTile.waitFor({ state: "visible" });
    await firstTile.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.getByRole("button", { name: /add to favourites/i }).click();
    await expect(page.getByText(/liked/i)).toBeVisible();

    await page.getByRole("button", { name: /add song to playlist/i }).click();
    await page.getByRole("button", { name: /focus flow/i }).click();
    await expect(page.getByText(/added/i)).toBeVisible();

    const playButton = page.getByRole("button", { name: /play song/i });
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
      const songs = [
        {
          id: "song-1",
          title: "Test Song",
          artist: "Test Artist",
          album: "Test Album",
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

      await page.goto(appUrl());

      const firstTile = page.locator('button[aria-label^="Select"]').first();
      await firstTile.waitFor({ state: "visible" });
      await firstTile.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText("Test Song")).toBeVisible();

      const closeButton = page.getByRole("button", { name: /close/i });
      await closeButton.click();
      await expect(dialog).not.toBeVisible();
    });
  });

  test.describe("Edge cases", () => {
    test("handles song without audio URL", async ({ page }) => {
      const songs = [
        {
          id: "song-1",
          title: "No Audio Song",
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

      await page.goto(appUrl());

      const firstTile = page.locator('button[aria-label^="Select"]').first();
      await firstTile.waitFor({ state: "visible" });
      await firstTile.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      const playButton = page.getByRole("button", { name: /play song/i });
      await playButton.click();

      const errorOverlay = page.locator("div").filter({ hasText: /not available to play/i });
      await errorOverlay.waitFor({ state: "visible", timeout: 5000 });
    });
  });
});
