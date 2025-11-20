import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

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
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("favourites"));

      await expect(page.getByRole("heading", { name: /favourites/i })).toBeVisible();
      
      // Wait for songs to load - find by text content since buttons don't have aria-labels
      await expect(page.getByText("Favourite Song 1")).toBeVisible();
      await expect(page.getByText("Favourite Song 2")).toBeVisible();

      // Find the button containing the first song by finding the row with the song title
      const song1Row = page.locator('button:has-text("Favourite Song 1")').first();
      await song1Row.click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      const unfavouriteButton = page.getByRole("button", { name: /unfavorite/i });
      await unfavouriteButton.click();

      // Wait for the song to be removed - refetch happens automatically
      await expect(page.getByText("Favourite Song 1")).not.toBeVisible({ timeout: 10000 });
      await expect(page.getByText("Favourite Song 2")).toBeVisible();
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

