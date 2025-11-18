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
  test("toggles favourites and adds songs to playlists", async ({ page }) => {
    const catalog: Record<string, Song> = {};
    const genres = ["Pop", "Rock", "Indie"];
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
        const genre = filter.genre && genres.includes(filter.genre) ? filter.genre : genres[0];
        const list = Object.values(catalog).filter((song) => song.genre === genre);
        const offset = (variables?.offset as number) ?? 0;
        const first = (variables?.first as number) ?? list.length;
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
});
