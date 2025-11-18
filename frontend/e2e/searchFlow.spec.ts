import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

test.describe("Search results E2E", () => {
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
        const offset = (variables?.offset as number) ?? 0;
        const first = (variables?.first as number) ?? songs.length;
        const slice = songs.slice(offset, offset + first);
        return {
          data: {
            songs: {
              songs: slice,
              totalCount: songs.length,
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
      "*": () => ({ data: {} }),
    });

    await page.goto(appUrl("search?q=lofi"));

    await expect(page.getByRole("heading", { name: /results for "lofi"/i })).toBeVisible();
    await expect(page.getByText("LoFi Sunrise")).toBeVisible();

    await page.getByRole("button", { name: /load more/i }).click();
    await expect(page.getByText("Midnight Code")).toBeVisible();

    const artistToggle = page.getByRole("button", { name: /toggle artists filter section/i });
    await artistToggle.click();

    const artistCheckbox = page.getByRole("checkbox", { name: "Nova Pulse" });
    await artistCheckbox.check();
    await expect(page.getByRole("button", { name: "Clear" })).toBeVisible();

    await page.getByRole("button", { name: "Clear" }).click();
    await expect(artistCheckbox).not.toBeChecked();
  });
});
