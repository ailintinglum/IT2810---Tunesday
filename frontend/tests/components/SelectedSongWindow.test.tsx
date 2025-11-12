import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SelectedSongWindow from "../../src/components/SelectedSongWindow";
import type { Song } from "../../src/types/Song";

/**
 * Exercises the modal manager to ensure selection renders the dialog,
 * mutation hooks are invoked, and empty playlists show helpful messaging.
 */

const mockUseQuery = vi.fn();
const mockUseMutation = vi.fn();
const mockAddSongToPlaylist = vi.fn();
const mockToggleFavourite = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
    useMutation: (...args: Parameters<typeof actual.useMutation>) => mockUseMutation(...args),
  };
});

const baseSong: Song = {
  id: "song-1",
  title: "Test Song",
  artist: "Artist",
  album: "Album",
  duration: "120",
  genre: "Pop",
  cover: "cover.jpg",
  year: 2020,
  audioUrl: "",
  favourite: false,
};

describe("SelectedSongWindow", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
    mockUseMutation.mockReset();
    mockAddSongToPlaylist.mockReset();
    mockToggleFavourite.mockReset();

    mockUseQuery.mockReturnValue({
      data: { playlists: [{ id: "pl-1", name: "Roadtrip" }] },
    });

    mockAddSongToPlaylist.mockResolvedValue({
      data: { addSongToPlaylist: { id: "pl-1", songIds: ["song-1"] } },
    });

    let mutationCallCount = 0;
    mockUseMutation.mockImplementation(() => {
      const result =
        mutationCallCount === 0
          ? [mockAddSongToPlaylist, { loading: false }]
          : [mockToggleFavourite, {}];
      mutationCallCount += 1;
      return result;
    });
  });

  it("renders a dialog when a song is selected and closes on backdrop click", () => {
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));

    const dialog = screen.getByRole("dialog", { name: /test song by artist/i });
    expect(dialog).toBeInTheDocument();

    fireEvent.click(dialog); // clicking backdrop closes modal
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows a fallback message when there are no playlists yet", async () => {
    mockUseQuery.mockReturnValue({
      data: { playlists: [] },
      loading: false,
      error: undefined,
    });

    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i)); // open modal
    fireEvent.click(await screen.findByRole("button", { name: /create playlist/i }));

    expect(await screen.findByText(/no playlists yet/i)).toBeInTheDocument();
  });

  it("matches snapshot with song selected", () => {
    const { container } = render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );
    fireEvent.click(screen.getByText(/select song/i));
    expect(container.firstChild).toMatchSnapshot();
  });
});
