import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useMutation } from "@apollo/client";
import type { Song } from "@/types/Song";
import { LOG_PLAY } from "@/apollo/queries";

/**
 * useAudioPlayer hides all logic needed to drive the browser Audio API.
 * It accepts a playlist and returns a tiny controller object so UI components can stay declarative.
 * The hook intentionally keeps internal state minimal: we only store booleans and ids, never the audio element.
 *
 * @param songs - The list of songs to play from
 * @param shuffleOn - Whether shuffle mode is enabled
 * @returns An object containing playback state and control functions
 */
export function useAudioPlayer(songs: Song[], shuffleOn: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [logPlay] = useMutation(LOG_PLAY);

  // Log when a song starts playing
  useEffect(() => {
    if (!currentSong || !currentSong.duration) return;

    // Handle duration as string (MM:SS format) or number (seconds)
    let seconds = 0;
    if (typeof currentSong.duration === "string") {
      const parts = currentSong.duration.split(":").map(Number);
      seconds =
        parts && parts.length === 2 && parts.every((n) => Number.isFinite(n))
          ? parts[0] * 60 + parts[1]
          : 0;
    } else if (typeof currentSong.duration === "number") {
      seconds = currentSong.duration;
    }

    logPlay({
      variables: { songId: currentSong.id, durationSec: seconds },
    });
  }, [currentSong, logPlay]);

  const songsWithAudio = useMemo(() => songs.filter((s) => s.audioUrl), [songs]);

  const shuffledIndices = useMemo(() => {
    if (!shuffleOn) return null;

    const indices = songsWithAudio.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }, [shuffleOn, songsWithAudio]);

  const playbackQueue = useMemo(() => {
    if (shuffleOn && shuffledIndices) {
      return shuffledIndices
        .map((index) => songsWithAudio[index])
        .filter((song): song is Song => Boolean(song));
    }
    return songsWithAudio;
  }, [shuffleOn, shuffledIndices, songsWithAudio]);
  const queueLength =
    (shuffleOn && shuffledIndices ? shuffledIndices.length : songsWithAudio.length) || 0;

  //Load and play the song located at the requested index.
  //The method changes the true index whenever shuffle is active so we skip through the random order.
  const playSongAtIndex = useCallback(
    (index: number) => {
      if (queueLength === 0) return;

      const normalizedIndex = ((index % queueLength) + queueLength) % queueLength;
      const actualIndex =
        shuffleOn && shuffledIndices ? shuffledIndices[normalizedIndex] : normalizedIndex;

      const songToPlay = songsWithAudio[actualIndex];
      if (!songToPlay?.audioUrl) return;

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }

      audioRef.current.src = songToPlay.audioUrl;
      audioRef.current.load();
      
      // Clear any previous error messages when playing a new song
      setErrorMessage(null);
      
      // Make current song immediately with pink background even if it doesnt work to play the song
      setCurrentSong(songToPlay);
      setCurrentIndex(normalizedIndex);
      
      audioRef.current
        .play()
        .then(() => {
          setPlaying(true);
          // Ensure error is cleared when a song is playing
        })
        .catch((err) => {
          console.error("Couldn't start to play song:", err);
          setPlaying(false);
          setErrorMessage("This song is not available to play");
        });
    },
    [songsWithAudio, shuffleOn, shuffledIndices, queueLength],
  );

  // External controls exposed to pages. Each one delegates to playSongAtIndex so shuffle stays consistent
  const play = useCallback(() => {
    if (currentSong && audioRef.current) {
      setErrorMessage(null); // Clear error when resuming playbook
      audioRef.current
        .play()
        .then(() => {
          setPlaying(true);
        })
        .catch((err) => {
          console.error("Couldn't resume playing song:", err);
          setPlaying(false);
          setErrorMessage("This song is not available to play");
        });
    } else {
      playSongAtIndex(0);
    }
  }, [currentSong, playSongAtIndex]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (playing) {
      pause();
    } else {
      play();
    }
  }, [playing, play, pause]);

  const next = useCallback(() => {
    playSongAtIndex(currentIndex + 1);
  }, [currentIndex, playSongAtIndex]);

  const previous = useCallback(() => {
    if (queueLength === 0) return;
    const newIndex = (currentIndex - 1 + queueLength) % queueLength;
    playSongAtIndex(newIndex);
  }, [currentIndex, queueLength, playSongAtIndex]);

  const clearError = useCallback(() => setErrorMessage(null), []);

  useEffect(() => {
    if (!currentSong || !playbackQueue?.length) return;
    const index = playbackQueue.findIndex((song) => song.id === currentSong.id);
    if (index >= 0 && index !== currentIndex) {
      setCurrentIndex(index);
    }
  }, [playbackQueue, currentSong, currentIndex]);

  // Reset when songs change
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setPlaying(false);
    setCurrentSong(null);
    setCurrentIndex(0);
  }, [songs]);

  // music stops playing when leaving the page
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return {
    playing,
    currentSong,
    currentIndex,
    togglePlayPause,
    // play a specific song by id (useful for single-item play controls)
    playSongById: (id: string) => {
      const idx = songsWithAudio.findIndex((s) => s.id === id);
      if (idx >= 0) playSongAtIndex(idx);
    },
    next,
    previous,
    hasSongs: songsWithAudio.length > 0,
    errorMessage,
    clearError,
    playbackQueue,
  };
}
