import { describe, it, expect, beforeEach, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { InMemoryCache } from "@apollo/client";
import { MockedProvider, type MockedResponse } from "@apollo/client/testing";
import SelectedSongWindow from "../../src/components/SelectedSongWindow";
import {
  GET_PLAYLISTS,
  ADD_SONG_TO_PLAYLIST,
  TOGGLE_FAVOURITE,
} from "../../src/apollo/queries";
import type { Song } from "../../src/types/Song";

const sampleSong: Song = {
  id: "song-aurora",
  title: "Aurora Skies",
  artist: "Freya Sol",
  album: "Polar Nights",
  duration: "03:45",
  genre: "Pop",
  cover: "https://example.com/aurora.jpg",
  year: 2024,
  audioUrl: "https://example.com/audio.mp3",
  favourite: false,
};

const playlistPayload = {
  playlists: [
    {
      __typename: "Playlist" as const,
      id: "playlist-focus",
      name: "Focus Flow",
      songIds: [],
      createdAt: "2024-01-10T00:00:00.000Z",
      songs: [],
    },
  ],
};

function renderSelectedSongWindow(mocks: MockedResponse[]) {
  return render(
    <MockedProvider
      mocks={mocks}
      cache={
        new InMemoryCache({
          typePolicies: {
            Playlist: { keyFields: ["id"] },
          },
        })
      }
    >
      <SelectedSongWindow>
        {(select) => (
          <button
            type="button"
            aria-label="Open Aurora Skies modal"
            onClick={() => select(sampleSong)}
          >
            Open modal
          </button>
        )}
      </SelectedSongWindow>
    </MockedProvider>,
  );
}

describe("SelectedSongWindow end-to-end", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("runs the happy path of favouriting and adding a song to a playlist", async () => {
    const historySpy = vi.spyOn(window.history, "pushState").mockImplementation(() => {});

    const mocks: MockedResponse[] = [
      {
        request: { query: GET_PLAYLISTS },
        result: { data: playlistPayload },
      },
      {
        request: { query: TOGGLE_FAVOURITE, variables: { id: sampleSong.id } },
        result: {
          data: {
            toggleFavourite: {
              __typename: "Song",
              ...sampleSong,
              favourite: true,
            },
          },
        },
      },
      {
        request: {
          query: ADD_SONG_TO_PLAYLIST,
          variables: { playlistId: "playlist-focus", songId: sampleSong.id },
        },
        result: {
          data: {
            addSongToPlaylist: {
              __typename: "Playlist",
              id: "playlist-focus",
              name: "Focus Flow",
              songIds: [sampleSong.id],
              createdAt: "2024-01-10T00:00:00.000Z",
            },
          },
        },
      },
      {
        // Refetch triggered by the mutation
        request: { query: GET_PLAYLISTS },
        result: {
          data: {
            playlists: [
              {
                __typename: "Playlist",
                id: "playlist-focus",
                name: "Focus Flow",
                songIds: [sampleSong.id],
                createdAt: "2024-01-10T00:00:00.000Z",
                songs: [{ __typename: "Song", id: sampleSong.id, cover: sampleSong.cover }],
              },
            ],
          },
        },
      },
    ];

    renderSelectedSongWindow(mocks);

    fireEvent.click(screen.getByLabelText("Open Aurora Skies modal"));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());

    // Favourite the song and ensure optimistic UI syncs with GraphQL response
    fireEvent.click(screen.getByLabelText("Add to favourites"));
    await waitFor(() => expect(screen.getByText("LIKED")).toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByLabelText("Remove from favourites")).toBeInTheDocument(),
    );

    // Open playlist menu and add the song
    fireEvent.click(screen.getByLabelText("Add song to playlist"));
    const playlistButton = await screen.findByRole("button", { name: /focus flow/i });
    fireEvent.click(playlistButton);

    await waitFor(() => expect(screen.getByText("ADDED")).toBeInTheDocument());

    await waitFor(
      () => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    expect(historySpy).toHaveBeenCalled();
  });

  it("keeps the modal open and reports errors when playlist mutation fails", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const mocks: MockedResponse[] = [
      {
        request: { query: GET_PLAYLISTS },
        result: { data: playlistPayload },
      },
      {
        request: {
          query: ADD_SONG_TO_PLAYLIST,
          variables: { playlistId: "playlist-focus", songId: sampleSong.id },
        },
        error: new Error("Playlist not found"),
      },
    ];

    renderSelectedSongWindow(mocks);

    fireEvent.click(screen.getByLabelText("Open Aurora Skies modal"));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText("Add song to playlist"));
    const playlistButton = await screen.findByRole("button", { name: /focus flow/i });
    fireEvent.click(playlistButton);

    await waitFor(() => expect(consoleSpy).toHaveBeenCalled());
    expect(screen.queryByText("ADDED")).not.toBeInTheDocument();
    expect(
      screen.getByRole("menu", { name: /choose playlist/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
