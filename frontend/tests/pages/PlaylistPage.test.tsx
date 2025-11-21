import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PlaylistPage from "@/pages/PlaylistPage";
import type { Song } from "@/types/Song";
import type { ButtonHTMLAttributes, ReactNode } from "react";
/**
 * PlaylistPage page test suite ensures expected behaviour remains stable.
 */

const mockUseSongs = vi.fn();
const mockUseAudioPlayer = vi.fn();
const mockUseParams = vi.fn();
const mockUseNavigate = vi.fn();
const mockUseQuery = vi.fn();
const mockUseMutation = vi.fn();
const songsTableSpy = vi.fn();

vi.mock("@/hooks/useSongs", () => ({
  useSongs: (...args: Parameters<typeof mockUseSongs>) => mockUseSongs(...args),
}));

vi.mock("@/hooks/useAudioPlayer", () => ({
  useAudioPlayer: (...args: Parameters<typeof mockUseAudioPlayer>) => mockUseAudioPlayer(...args),
}));

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
    useMutation: (...args: Parameters<typeof actual.useMutation>) => mockUseMutation(...args),
  };
});

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useParams: () => mockUseParams(),
    useNavigate: () => mockUseNavigate,
  };
});

vi.mock("@/components/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/MainButton", () => ({
  __esModule: true,
  default: ({
    onClick,
    children,
    icon,
    className,
    disabled,
    title,
    "aria-label": ariaLabel,
    "aria-pressed": ariaPressed,
  }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: (size: number) => ReactNode }) => (
    <button
      type="button"
      onClick={onClick}
      className={className}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      title={title}
      disabled={disabled}
    >
      {typeof icon === "function" ? icon(24) : null}
      {children ?? ariaLabel}
    </button>
  ),
}));

vi.mock("@/components/SelectedSongWindow", () => ({
  __esModule: true,
  default: ({ children }: { children: (select: (song: Song) => void) => React.ReactNode }) => (
    <div data-testid="selected-window">{children(vi.fn())}</div>
  ),
}));

vi.mock("@/components/SongsTableList", () => ({
  __esModule: true,
  default: (props: unknown) => {
    songsTableSpy(props);
    return <div data-testid="songs-table" />;
  },
}));

describe("PlaylistPage", () => {
  const sampleSongs: Song[] = [
    {
      id: "1",
      title: "First",
      artist: "Artist A",
      album: "Album A",
      duration: "180",
      genre: "Pop",
      cover: "",
      year: 2020,
      audioUrl: "/first.mp3",
      favourite: false,
    },
  ];

  beforeEach(() => {
    mockUseSongs.mockReset();
    mockUseAudioPlayer.mockReset();
    mockUseParams.mockReturnValue({});
    mockUseNavigate.mockReset();
    mockUseQuery.mockReset();
    mockUseMutation.mockReset();
    songsTableSpy.mockReset();
    mockUseMutation.mockReturnValue([vi.fn()]);

    mockUseSongs.mockReturnValue({
      songs: sampleSongs,
      loading: false,
      error: null,
    });

    mockUseAudioPlayer.mockReturnValue({
      playing: false,
      currentSong: sampleSongs[0],
      togglePlayPause: vi.fn(),
      next: vi.fn(),
      previous: vi.fn(),
      playSongById: vi.fn(),
      hasSongs: true,
      errorMessage: null,
      clearError: vi.fn(),
    });

    mockUseQuery.mockReturnValue({ data: undefined, loading: false, error: undefined });
  });

  it("renders random songs when no custom playlist is requested", () => {
    render(<PlaylistPage />);

    expect(screen.getByText(/random songs/i)).toBeInTheDocument();
    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        songs: sampleSongs,
        activeSongId: "1",
      }),
    );
  });

  it("loads custom playlists when a route parameter is provided", () => {
    mockUseParams.mockReturnValue({ name: "Custom%20Mix" });
    const customSongs: Song[] = [
      {
        ...sampleSongs[0],
        id: "custom",
        title: "Custom Song",
        audioUrl: "/c.mp3",
      },
    ];

    mockUseQuery.mockReturnValue({
      data: { playlistByName: { songs: customSongs } },
      loading: false,
      error: undefined,
    });

    render(<PlaylistPage />);

    expect(screen.getByText("Custom Mix")).toBeInTheDocument();
    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        songs: customSongs,
      }),
    );
  });

  it("wires playback controls to the audio player hook", () => {
    const togglePlayPause = vi.fn();
    const previous = vi.fn();
    const next = vi.fn();
    mockUseAudioPlayer.mockReturnValue({
      playing: false,
      currentSong: null,
      togglePlayPause,
      previous,
      next,
      hasSongs: true,
    });

    render(<PlaylistPage />);

    fireEvent.click(screen.getByRole("button", { name: /play/i }));
    fireEvent.click(screen.getByRole("button", { name: /previous song/i }));
    fireEvent.click(screen.getByRole("button", { name: /next song/i }));

    expect(togglePlayPause).toHaveBeenCalled();
    expect(previous).toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });

  it("matches snapshot with random songs", () => {
    const { container } = render(<PlaylistPage />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("forwards errors from the default song feed to the table", () => {
    const error = { message: "Random feed failed" };
    mockUseSongs.mockReturnValue({
      songs: [],
      loading: false,
      error,
    });

    render(<PlaylistPage />);

    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        songs: [],
        error,
      }),
    );
  });

  it("navigates home when the desktop button is clicked", () => {
    render(<PlaylistPage />);
    fireEvent.click(screen.getByRole("button", { name: /go back to homepage/i }));
    expect(mockUseNavigate).toHaveBeenCalledWith("/");
  });

  it("displays audio errors and disables skip controls when no songs are available", () => {
    mockUseAudioPlayer.mockReturnValue({
      playing: false,
      currentSong: null,
      togglePlayPause: vi.fn(),
      next: vi.fn(),
      previous: vi.fn(),
      playSongById: vi.fn(),
      hasSongs: false,
      errorMessage: "Playback failed",
      clearError: vi.fn(),
    });

    render(<PlaylistPage />);

    expect(screen.getByText(/playback failed/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /previous song/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /next song/i })).toBeDisabled();
  });

  it("toggles shuffle mode via the shuffle button", () => {
    render(<PlaylistPage />);
    const shuffleButton = screen.getByRole("button", { name: /shuffle/i });

    expect(shuffleButton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(shuffleButton);
    expect(shuffleButton).toHaveAttribute("aria-pressed", "true");
  });

  it("renders playlist cover art when a custom playlist provides one", () => {
    mockUseParams.mockReturnValue({ name: "Cover%20Mix" });
    mockUseQuery.mockReturnValue({
      data: {
        playlistByName: {
          songs: [{ ...sampleSongs[0], cover: "/cover.png" }],
        },
      },
      loading: false,
      error: undefined,
    });

    render(<PlaylistPage />);
    expect(screen.getByAltText(/cover mix cover/i)).toBeInTheDocument();
  });

  it("passes playlist query errors to the songs table for custom playlists", () => {
    mockUseParams.mockReturnValue({ name: "Focus%20Flow" });
    const error = { message: "Playlist failed" };
    mockUseQuery.mockReturnValue({
      data: undefined,
      loading: false,
      error,
    });

    render(<PlaylistPage />);

    expect(songsTableSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        error,
        songs: [],
      }),
    );
    expect(screen.getByText("Focus Flow")).toBeInTheDocument();
  });

  it("reorders songs based on playback queue when shuffle is enabled", () => {
    const songs = [
      { ...sampleSongs[0], id: "a", title: "Alpha" },
      { ...sampleSongs[0], id: "b", title: "Beta" },
    ];
    mockUseSongs.mockReturnValue({ songs, loading: false, error: null });
    mockUseAudioPlayer.mockImplementation((_songs, shuffle) => ({
      playing: false,
      currentSong: null,
      togglePlayPause: vi.fn(),
      next: vi.fn(),
      previous: vi.fn(),
      playSongById: vi.fn(),
      hasSongs: true,
      errorMessage: null,
      clearError: vi.fn(),
      playbackQueue: shuffle ? [songs[1], songs[0]] : null,
    }));

    render(<PlaylistPage />);
    fireEvent.click(screen.getByRole("button", { name: /shuffle/i }));

    const props = songsTableSpy.mock.calls.at(-1)?.[0] as { songs: Song[] };
    expect(props.songs.map((s) => s.id)).toEqual(["b", "a"]);
  });

  it("ignores remove requests when playlist context is missing", async () => {
    const removeSongMock = vi.fn();
    mockUseMutation.mockReturnValue([removeSongMock]);

    render(<PlaylistPage />);
    const props = songsTableSpy.mock.calls.at(-1)?.[0] as { onRemoveSong?: (song: Song) => void };
    await props.onRemoveSong?.(sampleSongs[0]);

    expect(removeSongMock).not.toHaveBeenCalled();
  });

  it("removes songs from a custom playlist using the mutation", async () => {
    const customSongs: Song[] = [{ ...sampleSongs[0], id: "c1", title: "Custom" }];
    mockUseParams.mockReturnValue({ name: "Custom" });
    mockUseQuery.mockReturnValue({
      data: { playlistByName: { id: "pid", songs: customSongs } },
      loading: false,
      error: undefined,
    });
    const removeSongMock = vi.fn().mockResolvedValue({});
    mockUseMutation.mockReturnValue([removeSongMock]);

    render(<PlaylistPage />);
    const props = songsTableSpy.mock.calls.at(-1)?.[0] as { onRemoveSong?: (song: Song) => void };
    await props.onRemoveSong?.(customSongs[0]);

    expect(removeSongMock).toHaveBeenCalledWith({
      variables: { playlistId: "pid", songId: "c1" },
    });
  });
});
