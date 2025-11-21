import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

/**
 * FavouritesPage E2E test suite ensures expected behaviour remains stable.
 *
 * Features
 * - Displays a list of favourite songs
 * - Toggles the favourite status of a song
 * - Navigates back to the home page
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 */
test.describe("FavouritesPage E2E", () => {
  test.describe("Happy paths", () => {
    test("displays favourite songs and toggles favourite status", async ({ page }) => {
      let favouriteSongs = [
        {
          id: "fav-1",
          title: "Favourite Song 1",
          artist: "Artist 1",
          album: "Album 1",
          duration: "200",
          genre: "Pop",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: true,
        },
        {
          id: "fav-2",
          title: "Favourite Song 2",
          artist: "Artist 2",
          album: "Album 2",
          duration: "210",
          genre: "Rock",
          cover: "https://placehold.co/200x200",
          audioUrl: "",
          favourite: true,
        },
      ];

      await setupGraphQLMocks(page, {
        GetFavourites: () => ({
          data: {
            favouriteSongs: favouriteSongs,
          },
        }),
        ToggleFavourite: ({ variables }) => {
          const songId = variables?.id as string;
          const song = favouriteSongs.find((s) => s.id === songId);
          if (song) {
            song.favourite = !song.favourite;
            favouriteSongs = favouriteSongs.filter((s) => s.favourite);
          }
          return {
            data: {
              toggleFavourite: song ?? null,
            },
          };
        },
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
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
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("favourites"));

      await expect(page.getByRole("heading", { name: /favourites/i })).toBeVisible();

      // Wait for loading to complete - wait for "Loading…" text to disappear
      await page.waitForFunction(() => !document.body.textContent?.includes("Loading…"), {
        timeout: 15000,
      });

      // Wait for the ul element to be present (song list container)
      await page.waitForSelector('ul[aria-label="Song table list"]', { timeout: 15000 });

      // Wait for songs to be visible - use role button with name containing song title
      await expect(page.getByRole("button", { name: /favourite song 1/i }).first()).toBeVisible({
        timeout: 15000,
      });
      await expect(page.getByRole("button", { name: /favourite song 2/i }).first()).toBeVisible();

      // Find the button containing the first song
      const song1Button = page.getByRole("button", { name: /favourite song 1/i }).first();
      await song1Button.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      await dialog.press("Escape");
      await expect(dialog).not.toBeVisible();

      const unfavouriteButton = page.getByRole("button", { name: /unfavorite favourite song 1/i });
      await unfavouriteButton.click();

      // Wait for the song to be removed - refetch happens automatically
      await expect(page.getByRole("button", { name: /favourite song 1/i }).first()).not.toBeVisible(
        { timeout: 10000 },
      );
      await expect(page.getByRole("button", { name: /favourite song 2/i }).first()).toBeVisible();
    });

    test("navigates back to home", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetFavourites: () => ({
          data: {
            favouriteSongs: [],
          },
        }),
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("favourites"));

      const homeButton = page.getByRole("button", { name: /go back to homepage/i });
      await homeButton.click();

      await expect(page).toHaveURL(new RegExp("/$"));
    });
  });

  test.describe("Edge cases", () => {
    test("handles empty favourites list", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetFavourites: () => ({
          data: {
            favouriteSongs: [],
          },
        }),
        GetPlaylists: () => ({
          data: {
            playlists: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("favourites"));

      await expect(page.getByRole("heading", { name: /favourites/i })).toBeVisible();
    });
  });
});
