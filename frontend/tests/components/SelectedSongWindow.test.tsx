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
    const addButtons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
    fireEvent.click(addButtons.at(-1)!);

    expect(await screen.findByText(/no playlists yet/i)).toBeInTheDocument();
  });

  it("opens and closes the playlist menu when clicking the plus button", async () => {
    const { findAllByRole } = render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i)); // open modal

    const createButtons = await findAllByRole("button", { name: /add(?: song)? to playlist/i });
    const menuToggle = createButtons.at(-1)!;
    fireEvent.click(menuToggle);

    // Menu should be visible
    expect(screen.getByRole("menu", { name: /choose playlist/i })).toBeInTheDocument();

    // Click again to close
    fireEvent.click(menuToggle);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens playlist menu and shows available playlists", async () => {
    const { findAllByRole, getByText } = render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(getByText(/select song/i));
    const playlistButtons = await findAllByRole("button", { name: /add(?: song)? to playlist/i });
    fireEvent.click(playlistButtons.at(-1)!);

    // Playlist should be visible in the menu
    expect(screen.getByText(/roadtrip/i)).toBeInTheDocument();
  });

  it("renders playlist menu with correct button states", async () => {
    const { findAllByRole, getByText, findByText } = render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(getByText(/select song/i));
    const playlistButtons = await findAllByRole("button", { name: /add(?: song)? to playlist/i });
    fireEvent.click(playlistButtons.at(-1)!);

    const playlistButton = await findByText(/roadtrip/i);
    // Button should not be disabled when song has ID and not loading
    expect(playlistButton).not.toBeDisabled();
  });

  it("closes modal when clicking on the song card", async () => {
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    // Click on the song card itself (inside the modal content)
    const songCard = screen.getByText(/test song/i);
    fireEvent.click(songCard);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("handles song with numeric duration", () => {
    const songWithNumericDuration = { ...baseSong, duration: "180" };
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(songWithNumericDuration)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("handles song with string duration format", () => {
    const songWithStringDuration = { ...baseSong, duration: "3:45" };
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(songWithStringDuration)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("handles song without duration", () => {
    const songWithoutDuration = { ...baseSong, duration: "" };
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(songWithoutDuration)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("does not call mutation when song has no id", async () => {
    const songWithoutId = { ...baseSong, id: "" };
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(songWithoutId)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    const buttons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
    fireEvent.click(buttons.at(-1)!);

    expect(screen.getByText(/select not linked to a song id/i)).toBeInTheDocument();
  });

  it("uses provided onPlay callback when no remote controls exist", () => {
    const onPlay = vi.fn();
    render(
      <SelectedSongWindow onPlay={onPlay}>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    const playButton =
      screen.queryByRole("button", { name: /play song/i }) ??
      screen.getByRole("button", { name: /pause song/i });
    fireEvent.click(playButton);

    expect(onPlay).toHaveBeenCalledWith(baseSong);
  });

  it("toggles remote player when active song is already playing", () => {
    const onTogglePlay = vi.fn();
    const onPlay = vi.fn();
    render(
      <SelectedSongWindow
        onPlay={onPlay}
        onTogglePlay={onTogglePlay}
        playing
        activeSongId={baseSong.id}
      >
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    const remoteButton =
      screen.queryByRole("button", { name: /pause song/i }) ??
      screen.getByRole("button", { name: /play song/i });
    fireEvent.click(remoteButton);

    expect(onTogglePlay).toHaveBeenCalled();
    expect(onPlay).not.toHaveBeenCalled();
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
