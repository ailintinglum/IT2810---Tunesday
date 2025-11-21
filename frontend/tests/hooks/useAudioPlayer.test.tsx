import { act, renderHook, waitFor } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import type { Song } from "@/types/Song";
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
 * Comprehensive test suite for useAudioPlayer covering:
 * - Happy paths: normal playback operations, navigation, shuffle
 * - Error paths: playback failures, error handling
 * - Edge cases: empty playlists, rapid interactions, state persistence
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

  describe("Happy paths", () => {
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

    it("plays a requested song directly via playSongById", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.playSongById("2");
        await Promise.resolve();
      });

      await waitFor(() => expect(result.current.currentSong?.id).toBe("2"));
    });

    it("wraps around when requesting the previous track", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      await act(async () => {
        result.current.previous();
        await Promise.resolve();
      });

      await waitFor(() => expect(result.current.currentSong?.id).toBe("2"));
    });

    it("resumes playback on toggle when a song is already selected", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      act(() => {
        result.current.togglePlayPause(); // pause
      });
      expect(result.current.playing).toBe(false);

      const playSpy = vi.spyOn(audioInstance!, "play");
      await act(async () => {
        result.current.togglePlayPause(); // resume using existing audio element
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.playing).toBe(true));
      expect(playSpy).toHaveBeenCalled();
    });

    it("respects shuffle order when advancing through the queue", async () => {
      const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, true));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() => expect(result.current.currentSong?.id).toBe("2"));

      await act(async () => {
        result.current.next();
        await Promise.resolve();
      });

      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));
      randomSpy.mockRestore();
    });

    it("reports hasSongs when audio URLs are present", () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));
      expect(result.current.hasSongs).toBe(true);
    });

    it("provides all required properties and functions", () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      expect(result.current).toHaveProperty("playing");
      expect(result.current).toHaveProperty("currentSong");
      expect(result.current).toHaveProperty("currentIndex");
      expect(result.current).toHaveProperty("togglePlayPause");
      expect(result.current).toHaveProperty("playSongById");
      expect(result.current).toHaveProperty("next");
      expect(result.current).toHaveProperty("previous");
      expect(result.current).toHaveProperty("hasSongs");
      expect(result.current).toHaveProperty("errorMessage");
      expect(result.current).toHaveProperty("clearError");
      expect(result.current).toHaveProperty("playbackQueue");
      expect(typeof result.current.togglePlayPause).toBe("function");
      expect(typeof result.current.playSongById).toBe("function");
      expect(typeof result.current.next).toBe("function");
      expect(typeof result.current.previous).toBe("function");
      expect(typeof result.current.clearError).toBe("function");
    });
  });

  describe("Error paths", () => {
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

    it("surfaces playback errors and clears them when requested", async () => {
      const previousAudio = global.Audio;
      class RejectAudio {
        src = "";
        currentTime = 0;
        load = vi.fn();
        play = vi.fn(() => Promise.reject(new Error("nope")));
        pause = vi.fn();
      }
      // @ts-expect-error override for tests
      global.Audio = RejectAudio;

      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() =>
        expect(result.current.errorMessage).toBe("This song is not available to play"),
      );

      act(() => {
        result.current.clearError();
      });
      expect(result.current.errorMessage).toBeNull();

      global.Audio = previousAudio;
    });

    it("handles playSongById with invalid song id gracefully", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.playSongById("nonexistent");
        await Promise.resolve();
      });

      // Should not crash, but also should not change current song
      expect(result.current.currentSong).toBeNull();
    });

    it("handles mutation errors gracefully", async () => {
      const errorLogPlay = vi.fn().mockRejectedValue(new Error("Mutation failed"));
      mockUseMutation.mockReturnValue([errorLogPlay]);

      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      // Should still work even if mutation fails
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));
      consoleErrorSpy.mockRestore();
    });
  });

  describe("Edge cases", () => {
    it("resets playback state when the song list changes", async () => {
      const { result, rerender } = renderHook(
        ({ playlist }: { playlist: Song[] }) => useAudioPlayer(playlist, false),
        { initialProps: { playlist: sampleSongs } },
      );

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      const pauseSpy = vi.spyOn(audioInstance!, "pause");
      const updatedSongs = [
        ...sampleSongs,
        { ...sampleSongs[0], id: "fresh", audioUrl: "/fresh.mp3" },
      ];
      rerender({ playlist: updatedSongs });

      expect(pauseSpy).toHaveBeenCalled();
      expect(result.current.playing).toBe(false);
      expect(result.current.currentSong).toBeNull();
      expect(result.current.currentIndex).toBe(0);
    });

    it("pauses playback when the hook unmounts", async () => {
      const { result, unmount } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      expect(audioInstance).toBeDefined();
      const pauseSpy = vi.spyOn(audioInstance!, "pause");
      unmount();
      expect(pauseSpy).toHaveBeenCalled();
    });

    it("handles empty song list", () => {
      const { result } = renderHook(() => useAudioPlayer([], false));
      expect(result.current.hasSongs).toBe(false);
      expect(result.current.currentSong).toBeNull();
      expect(result.current.playing).toBe(false);
    });

    it("handles songs with numeric duration", async () => {
      const numericDurationSongs: Song[] = [
        {
          id: "1",
          title: "Numeric",
          artist: "A",
          album: "AA",
          duration: "3:00",
          genre: "Pop",
          cover: "",
          year: 2023,
          audioUrl: "/numeric.mp3",
          favourite: false,
        },
      ];

      const { result } = renderHook(() => useAudioPlayer(numericDurationSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() => {
        expect(logPlay).toHaveBeenCalledWith({
          variables: { songId: "1", durationSec: 180 },
        });
      });
    });

    it("handles songs with invalid duration format", async () => {
      const invalidDurationSongs: Song[] = [
        {
          id: "1",
          title: "Invalid",
          artist: "A",
          album: "AA",
          duration: "invalid",
          genre: "Pop",
          cover: "",
          year: 2023,
          audioUrl: "/invalid.mp3",
          favourite: false,
        },
      ];

      const { result } = renderHook(() => useAudioPlayer(invalidDurationSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() => {
        expect(logPlay).toHaveBeenCalledWith({
          variables: { songId: "1", durationSec: 0 },
        });
      });
    });

    it("handles rapid toggle operations", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      act(() => {
        result.current.togglePlayPause();
        result.current.togglePlayPause();
        result.current.togglePlayPause();
      });

      // Should handle rapid toggles without crashing
      expect(result.current.currentSong?.id).toBe("1");
    });

    it("handles rapid navigation operations", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      await act(async () => {
        result.current.next();
        result.current.next();
        result.current.previous();
        await Promise.resolve();
      });

      // Should handle rapid navigation
      expect(result.current.currentSong).toBeDefined();
    });

    it("handles playSongById when no songs available", () => {
      const { result } = renderHook(() => useAudioPlayer([], false));

      act(() => {
        result.current.playSongById("1");
      });

      expect(result.current.currentSong).toBeNull();
    });

    it("handles next when at end of playlist", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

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

      await act(async () => {
        result.current.next();
        await Promise.resolve();
      });

      // Should wrap around to first song
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));
    });

    it("handles previous when at start of playlist", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      await act(async () => {
        result.current.previous();
        await Promise.resolve();
      });

      // Should wrap around to last song
      await waitFor(() => expect(result.current.currentSong?.id).toBe("2"));
    });

    it("handles shuffle with single song", async () => {
      const singleSong: Song[] = [sampleSongs[0]];
      const { result } = renderHook(() => useAudioPlayer(singleSong, true));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));
    });

    it("handles songs list change to empty list", async () => {
      const { result, rerender } = renderHook(
        ({ songs }: { songs: Song[] }) => useAudioPlayer(songs, false),
        { initialProps: { songs: sampleSongs } },
      );

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });
      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));

      rerender({ songs: [] });

      expect(result.current.currentSong).toBeNull();
      expect(result.current.playing).toBe(false);
      expect(result.current.hasSongs).toBe(false);
    });

    it("handles duration with single digit minutes", async () => {
      const shortDurationSongs: Song[] = [
        {
          id: "1",
          title: "Short",
          artist: "A",
          album: "AA",
          duration: "1:30",
          genre: "Pop",
          cover: "",
          year: 2023,
          audioUrl: "/short.mp3",
          favourite: false,
        },
      ];

      const { result } = renderHook(() => useAudioPlayer(shortDurationSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() => {
        expect(logPlay).toHaveBeenCalledWith({
          variables: { songId: "1", durationSec: 90 },
        });
      });
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot of audio player state when idle", () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));
      expect(result.current).toMatchSnapshot();
    });

    it("matches snapshot of audio player state when playing", async () => {
      const { result } = renderHook(() => useAudioPlayer(sampleSongs, false));

      await act(async () => {
        result.current.togglePlayPause();
        await Promise.resolve();
      });

      await waitFor(() => expect(result.current.currentSong?.id).toBe("1"));
      expect(result.current).toMatchSnapshot();
    });
  });
});
