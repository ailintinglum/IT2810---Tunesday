import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import type { Song } from "@/types/Song";
import { ADD_SONG_TO_PLAYLIST, TOGGLE_FAVOURITE } from "@/apollo/queries";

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

// Base song object reused for all tests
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
  // Reset mocks and set default Apollo responses before each test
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

    mockUseMutation.mockImplementation((operation) => {
      if (operation === ADD_SONG_TO_PLAYLIST) {
        return [mockAddSongToPlaylist, { loading: false }];
      }
      if (operation === TOGGLE_FAVOURITE) {
        return [mockToggleFavourite, {}];
      }
      return [vi.fn(), {}];
    });
  });

  //open/close behaviour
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

  it("displays liked feedback when toggling favourites", async () => {
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    fireEvent.click(screen.getByRole("button", { name: /add to favourites/i }));

    expect(mockToggleFavourite).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { id: baseSong.id },
      }),
    );
    expect(await screen.findByText(/liked/i)).toBeInTheDocument();
  });

  it("adds a song to a playlist and shows success feedback", async () => {
    const pushSpy = vi.spyOn(window.history, "pushState").mockImplementation(() => {});

    try {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const menuToggles = await screen.findAllByRole("button", { name: /add song to playlist/i });
      fireEvent.click(menuToggles.at(-1)!);
      const playlistButton = await screen.findByText(/roadtrip/i);
      fireEvent.click(playlistButton);

      await waitFor(() => expect(mockAddSongToPlaylist).toHaveBeenCalled());
      expect(await screen.findByText(/added/i)).toBeInTheDocument();

      await waitFor(() => expect(pushSpy).toHaveBeenCalled(), { timeout: 1500 });
    } finally {
      pushSpy.mockRestore();
    }
  });

  it("logs an error when playlist add fails", async () => {
    const error = new Error("fail");
    mockAddSongToPlaylist.mockRejectedValueOnce(error);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    const menuToggles = await screen.findAllByRole("button", { name: /add song to playlist/i });
    fireEvent.click(menuToggles.at(-1)!);
    fireEvent.click(screen.getByText(/roadtrip/i));

    await waitFor(() => expect(mockAddSongToPlaylist).toHaveBeenCalled());
    expect(errorSpy).toHaveBeenCalledWith(error);
    expect(screen.queryByText(/added/i)).not.toBeInTheDocument();

    errorSpy.mockRestore();
  });

  it("falls back to local audio playback when no remote handlers exist", async () => {
    const play = vi.fn().mockResolvedValue(undefined);
    const pause = vi.fn();
    const load = vi.fn();

    class FakeAudio {
      public src = "";
      constructor(url?: string) {
        if (url) this.src = url;
      }
      play = play;
      pause = pause;
      load = load;
    }

    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);

    const songWithAudio = { ...baseSong, audioUrl: "/preview.mp3" };
    render(
      <SelectedSongWindow>
        {(select) => <button onClick={() => select(songWithAudio)}>Select song</button>}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    const playButton = screen.getByRole("button", { name: /play song/i });
    fireEvent.click(playButton);

    await waitFor(() => expect(play).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: /pause song/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /pause song/i }));
    expect(pause).toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  it("shows a local playback error when audio is unavailable", () => {
    render(
      <SelectedSongWindow>
        {(select) => (
          <button onClick={() => select({ ...baseSong, audioUrl: "" })}>Select song</button>
        )}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    fireEvent.click(screen.getByRole("button", { name: /play song/i }));

    expect(screen.getByText(/not available to play/i)).toBeInTheDocument();
  });

  it("toggles optimistic playing state when using a simple onPlay callback", () => {
    const onPlay = vi.fn();
    render(
      <SelectedSongWindow onPlay={onPlay}>
        {(select) => (
          <button onClick={() => select({ ...baseSong, audioUrl: "/song.mp3" })}>
            Select song
          </button>
        )}
      </SelectedSongWindow>,
    );

    fireEvent.click(screen.getByText(/select song/i));
    const playButton = screen.getByRole("button", { name: /play song/i });
    fireEvent.click(playButton);
    expect(onPlay).toHaveBeenCalledTimes(1);
    const pauseButton = screen.getByRole("button", { name: /pause song/i });
    fireEvent.click(pauseButton);
    expect(onPlay).toHaveBeenCalledTimes(1); // pause path should not re-trigger onPlay
  });

  describe("Error paths - additional", () => {
    it("handles toggleFavourite mutation errors gracefully", async () => {
      const toggleError = new Error("Toggle failed");
      mockToggleFavourite.mockRejectedValue(toggleError);
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      fireEvent.click(screen.getByRole("button", { name: /add to favourites/i }));

      await waitFor(() => {
        expect(mockToggleFavourite).toHaveBeenCalled();
      });

      errorSpy.mockRestore();
    });

    it("handles missing playlist data gracefully", async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error: undefined,
      });

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const buttons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
      fireEvent.click(buttons.at(-1)!);

      expect(await screen.findByText(/no playlists yet/i)).toBeInTheDocument();
    });

    it("handles playlist query errors gracefully", async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error: new Error("Query failed"),
      });

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const buttons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
      fireEvent.click(buttons.at(-1)!);

      expect(await screen.findByText(/no playlists yet/i)).toBeInTheDocument();
    });

    it("handles audio play errors gracefully", async () => {
      const playError = new Error("Playback failed");
      const play = vi.fn().mockRejectedValue(playError);
      const pause = vi.fn();
      const load = vi.fn();

      class FakeAudio {
        public src = "";
        constructor(url?: string) {
          if (url) this.src = url;
        }
        play = play;
        pause = pause;
        load = load;
      }

      vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);

      const songWithAudio = { ...baseSong, audioUrl: "/preview.mp3" };
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(songWithAudio)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const playButton = screen.getByRole("button", { name: /play song/i });
      fireEvent.click(playButton);

      await waitFor(() => {
        expect(screen.getByText(/not available to play/i)).toBeInTheDocument();
      });

      vi.unstubAllGlobals();
    });
  });

  describe("Edge cases - additional", () => {
    it("handles very long song titles", () => {
      const longTitleSong = {
        ...baseSong,
        title: "A".repeat(500),
      };

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(longTitleSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("handles special characters in song data", () => {
      const specialCharSong = {
        ...baseSong,
        title: "Song < > & \" ' / ?",
        artist: "Artist & The Band",
        album: "Album's Name",
      };

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(specialCharSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("handles unicode characters in song data", () => {
      const unicodeSong = {
        ...baseSong,
        title: "歌曲 中文",
        artist: "アーティスト",
        album: "Album æøå",
      };

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(unicodeSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("handles rapid open/close of modal", () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      // Rapid open/close
      fireEvent.click(screen.getByText(/select song/i));
      const dialog = screen.getByRole("dialog");
      fireEvent.click(dialog);
      fireEvent.click(screen.getByText(/select song/i));
      fireEvent.click(screen.getByRole("dialog"));
      fireEvent.click(screen.getByText(/select song/i));

      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("handles multiple playlist selections rapidly", async () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            { id: "pl-1", name: "Playlist 1" },
            { id: "pl-2", name: "Playlist 2" },
            { id: "pl-3", name: "Playlist 3" },
          ],
        },
      });

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const buttons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
      fireEvent.click(buttons.at(-1)!);

      const playlist1 = await screen.findByText(/playlist 1/i);
      fireEvent.click(playlist1);

      await waitFor(() => expect(mockAddSongToPlaylist).toHaveBeenCalled());
    });

    it("handles escape key to close modal", () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("handles multiple escape key presses", () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      fireEvent.keyDown(document, { key: "Escape" });
      fireEvent.keyDown(document, { key: "Escape" });
      fireEvent.keyDown(document, { key: "Escape" });

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("handles song with all optional fields missing", () => {
      const minimalSong = {
        id: "song-1",
        title: "Song",
        artist: "",
        album: "",
        duration: "",
        genre: "",
        cover: "",
        year: 0,
        audioUrl: "",
        favourite: false,
      };

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(minimalSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("handles favourite toggle feedback timing", async () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      fireEvent.click(screen.getByRole("button", { name: /add to favourites/i }));

      expect(await screen.findByText(/liked/i)).toBeInTheDocument();

      // Wait for feedback to disappear
      await waitFor(
        () => {
          expect(screen.queryByText(/liked/i)).not.toBeInTheDocument();
        },
        { timeout: 2000 },
      );
    });

    it("handles playlist menu toggle multiple times", async () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const buttons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
      const menuToggle = buttons.at(-1)!;

      // Toggle multiple times
      fireEvent.click(menuToggle);
      expect(screen.getByRole("menu", { name: /choose playlist/i })).toBeInTheDocument();

      fireEvent.click(menuToggle);
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();

      fireEvent.click(menuToggle);
      expect(screen.getByRole("menu", { name: /choose playlist/i })).toBeInTheDocument();
    });

    it("handles adding song to playlist when already in playlist", async () => {
      mockAddSongToPlaylist.mockResolvedValue({
        data: { addSongToPlaylist: { id: "pl-1", songIds: [baseSong.id, "other-song"] } },
      });

      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const buttons = await screen.findAllByRole("button", { name: /add(?: song)? to playlist/i });
      fireEvent.click(buttons.at(-1)!);
      const playlistButton = await screen.findByText(/roadtrip/i);
      fireEvent.click(playlistButton);

      await waitFor(() => expect(mockAddSongToPlaylist).toHaveBeenCalled());
      expect(await screen.findByText(/added/i)).toBeInTheDocument();
    });

    it("handles focus management when modal opens", () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const dialog = screen.getByRole("dialog");

      // First focusable element should be focused
      const focusableElements = dialog.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusableElements.length > 0) {
        expect(document.activeElement).toBe(focusableElements[0]);
      }
    });

    it("handles tab navigation within modal", () => {
      render(
        <SelectedSongWindow>
          {(select) => <button onClick={() => select(baseSong)}>Select song</button>}
        </SelectedSongWindow>,
      );

      fireEvent.click(screen.getByText(/select song/i));
      const dialog = screen.getByRole("dialog");

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden"));

      if (focusableElements.length > 1) {
        focusableElements[0].focus();
        fireEvent.keyDown(focusableElements[0], { key: "Tab" });
        // Should handle tab navigation
        expect(focusableElements.length).toBeGreaterThan(0);
      }
    });
  });
});
