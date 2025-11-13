import { act, renderHook, waitFor } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayer } from "../../src/hooks/useAudioPlayer";
import type { Song } from "../../src/types/Song";
import { global } from "@apollo/client/utilities/globals";

const mockUseMutation = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useMutation: (...args: Parameters<typeof actual.useMutation>) => mockUseMutation(...args),
  };
});

/**
 * Mocks the browser Audio element so the hook can be exercised without touching real media.
 */
describe("useAudioPlayer", () => {
  const logPlay = vi.fn();
  let originalAudio: typeof Audio;
  let audioInstance:
    | {
        src: string;
        currentTime: number;
        load: ReturnType<typeof vi.fn>;
        play: ReturnType<typeof vi.fn>;
        pause: ReturnType<typeof vi.fn>;
      }
    | undefined;

  const sampleSongs: Song[] = [
    {
      id: "1",
      title: "First",
      artist: "A",
      album: "AA",
      duration: "3:00",
      genre: "Pop",
      cover: "",
      year: 2023,
      audioUrl: "/first.mp3",
      favourite: false,
    },
    {
      id: "2",
      title: "Second",
      artist: "B",
      album: "BB",
      duration: "2:30",
      genre: "Indie",
      cover: "",
      year: 2022,
      audioUrl: "/second.mp3",
      favourite: true,
    },
  ];

  beforeEach(() => {
    logPlay.mockReset();
    mockUseMutation.mockReturnValue([logPlay]);

    originalAudio = global.Audio;
    class MockAudio {
      src = "";
      currentTime = 0;
      load = vi.fn();
      play = vi.fn(() => Promise.resolve());
      pause = vi.fn();
      constructor() {
        // eslint-disable-next-line @typescript-eslint/no-this-alias
        audioInstance = this;
      }
    }
    // @ts-expect-error override for tests
    global.Audio = MockAudio;
  });

  afterAll(() => {
    global.Audio = originalAudio;
  });

  it("plays the first song, logs the play, and toggles pause", async () => {
    const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

    await act(async () => {
      result.current.togglePlayPause(); // first toggle should start playback
      await Promise.resolve(); // flush .then branch
    });

    await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));
    expect(audioInstance).toBeDefined();
    expect(result.current.playing).toBe(true);
    expect(audioInstance?.load).toHaveBeenCalled();
    expect(logPlay).toHaveBeenCalledWith({
      variables: { songId: "1", durationSec: 180 },
    });

    act(() => {
      result.current.togglePlayPause(); // second toggle should pause
    });
    expect(audioInstance?.pause).toHaveBeenCalled();
    expect(result.current.playing).toBe(false);
  });

  it("moves to the next track and reports hasSongs when audio URLs are present", async () => {
    const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

    expect(result.current.hasSongs).toBe(true);

    await act(async () => {
      result.current.togglePlayPause();
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

    await act(async () => {
      result.current.next();
      await Promise.resolve();
    });

    await waitFor(() => expect(result.current.currentSong?.id).toBe("2"));
    expect(result.current.currentIndex).toBe(1);
  });

  it("reports no songs when the list lacks audio URLs", () => {
    const withoutAudio: Song[] = [
      {
        id: "3",
        title: "Silent",
        artist: "C",
        album: "CC",
        duration: "100",
        genre: "Rock",
        cover: "",
        year: 2020,
        audioUrl: "",
        favourite: false,
      },
    ];

    const { result } = renderHook(() => useAudioPlayer(withoutAudio, false));
    expect(result.current.hasSongs).toBe(false);
  });

  it("matches snapshot of audio player state", () => {
    const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));
    expect(result.current).toMatchSnapshot();
  });
});
