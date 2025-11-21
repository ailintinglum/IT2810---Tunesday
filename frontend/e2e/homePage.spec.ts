import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

/**
 * HomePage E2E test suite ensures expected behaviour remains stable.
 *
 * Features
 * - Displays genre sections
 * - Navigates to favourites page
 * - Navigates to stats page
 * - Opens search field and navigates to search
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 */
test.describe("HomePage E2E", () => {
  test.describe("Happy paths", () => {
    test("displays genre sections and navigates", async ({ page }) => {
      const genres = ["Pop", "Rock", "EDM"];
      const songsByGenre: Record<
        string,
        Array<{
          id: string;
          title: string;
          artist: string;
          album: string;
          duration: string;
          genre: string;
          cover: string;
          audioUrl: string;
          favourite: boolean;
        }>
      > = {};

      genres.forEach((genre) => {
        songsByGenre[genre] = [
          {
            id: `${genre.toLowerCase()}-1`,
            title: `${genre} Song 1`,
            artist: `${genre} Artist`,
            album: `${genre} Album`,
            duration: "200",
            genre,
            cover: "https://placehold.co/200x200",
            audioUrl: "",
            favourite: false,
          },
        ];
      });

      await setupGraphQLMocks(page, {
        GetSongs: ({ variables }) => {
          const filter = (variables?.filter as { genre?: string }) ?? {};
          const genre = filter.genre || genres[0];
          const songs = songsByGenre[genre] || [];
          return {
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

      await expect(page.getByRole("heading", { name: /tunesday/i })).toBeVisible();

      for (const genre of genres) {
        const genreSection = page.locator(`text=${genre}`).first();
        await expect(genreSection).toBeVisible();
      }
    });

    test("navigates to favourites page", async ({ page }) => {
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

      await page.goto(appUrl());

      const favouritesButton = page.getByRole("button", { name: /favourites/i });
      await favouritesButton.click();

      await expect(page).toHaveURL(new RegExp("/favourites"));
    });

    test("navigates to stats page", async ({ page }) => {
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

      await page.goto(appUrl());

      const statsButton = page.getByRole("button", { name: /view stats/i });
      await statsButton.click();

      await expect(page).toHaveURL(new RegExp("/statistics"));
    });

    test("opens search field and navigates to search", async ({ page }) => {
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

      await page.goto(appUrl());

      const searchButton = page.getByRole("button", { name: /open search/i });
      await searchButton.click();

      // Use the desktop search input (more specific)
      const searchInput = page.getByRole("textbox", { name: /song search field/i });
      await expect(searchInput).toBeVisible();

      await searchInput.fill("test query");
      await searchInput.press("Enter");

      await expect(page).toHaveURL(new RegExp("/search"));
    });
  });

  test.describe("Edge cases", () => {
    test("handles empty genre sections", async ({ page }) => {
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

      await page.goto(appUrl());

      await expect(page.getByRole("heading", { name: /tunesday/i })).toBeVisible();
    });
  });
});
