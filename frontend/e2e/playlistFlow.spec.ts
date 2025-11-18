import { expect, test } from "@playwright/test";
import { setupGraphQLMocks } from "./utils/graphqlMock";
import { appUrl } from "./utils/urls";

test.describe("Playlist management E2E", () => {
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

    await page.goto(appUrl("playlist"));

    await expect(page.getByText("Deep Focus")).toBeVisible();

    await page.getByRole("button", { name: /create playlist/i }).click();
    const nameInput = page.getByLabel("Input playlist name");
    await nameInput.fill("Deep Work");
    await page.getByRole("button", { name: "Add playlist" }).click();
    await expect(page.getByText("Deep Work")).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: /delete playlist deep focus/i }).click();
    await expect(page.getByText("Deep Focus")).not.toBeVisible();
  });
});
