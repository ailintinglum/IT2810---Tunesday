import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

/**
 * StatsPage E2E test suite ensures expected behaviour remains stable.
 *
 * Features
 * - Displays monthly statistics
 * - Navigates back to home
 * - Handles empty statistics
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 */
test.describe("StatsPage E2E", () => {
  test.describe("Happy paths", () => {
    test("displays monthly statistics", async ({ page }) => {
      const topSong = {
        id: "top-1",
        title: "Top Song",
        artist: "Top Artist",
        album: "Top Album",
        duration: "200",
        genre: "Pop",
        cover: "https://placehold.co/200x200",
        audioUrl: "",
        favourite: false,
      };

      const topArtists = [
        {
          artist: "Artist 1",
          totalListenSec: 600,
          cover: "https://placehold.co/200x200",
        },
        {
          artist: "Artist 2",
          totalListenSec: 480,
          cover: "https://placehold.co/200x200",
        },
      ];

      const timeline = [
        { time: "2024-01-01T00:00:00Z", totalListenSec: 300 },
        { time: "2024-01-02T00:00:00Z", totalListenSec: 480 },
        { time: "2024-01-03T00:00:00Z", totalListenSec: 180 },
      ];

      await setupGraphQLMocks(page, {
        GetStats: () => ({
          data: {
            topSongThisMonth: topSong,
            topArtistsThisMonth: topArtists,
            listeningTimelineToday: timeline,
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("statistics"));

      await expect(page.getByRole("heading", { name: /statistics/i })).toBeVisible();
      // Use more specific selector to avoid multiple matches
      await expect(page.getByRole("heading", { name: "Top Song", exact: true })).toBeVisible();
      await expect(page.getByText("Artist 1", { exact: true })).toBeVisible();
      await expect(page.getByText("Artist 2", { exact: true })).toBeVisible();
    });

    test("navigates back to home", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetStats: () => ({
          data: {
            topSongThisMonth: null,
            topArtistsThisMonth: [],
            listeningTimelineToday: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("statistics"));

      const homeButton = page.getByRole("button", { name: /go back to homepage/i });
      await homeButton.click();

      await expect(page).toHaveURL(new RegExp("/$"));
    });
  });

  test.describe("Edge cases", () => {
    test("handles empty statistics", async ({ page }) => {
      await setupGraphQLMocks(page, {
        GetStats: () => ({
          data: {
            topSongThisMonth: null,
            topArtistsThisMonth: [],
            listeningTimelineToday: [],
          },
        }),
        "*": () => ({ data: {} }),
      });

      await page.goto(appUrl("statistics"));

      await expect(page.getByRole("heading", { name: /statistics/i })).toBeVisible();
    });
  });
});
