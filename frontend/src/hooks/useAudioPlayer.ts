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
  // Single audio tag we reuse across event handlers. Keeping it in a ref stops React from re-rendering on playback events.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Mutation records that a track was started, which goes the analytics dashboard in the backend
  const [logPlay] = useMutation(LOG_PLAY);

  // Whenever the active song changes we trigger the log mutation with a defensive parse of the duration string.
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
      variables: {
        songId: currentSong.id,
        durationSec: seconds,
      },
    });
  }, [currentSong, logPlay]);

  const songsWithAudio = useMemo(() => songs.filter((s) => !!s.audioUrl), [songs]);

  const shuffledIndices = useMemo(() => {
    if (!shuffleOn) return null;

    const indices = songsWithAudio.map((_, i) => i);

    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    return indices;
  }, [shuffleOn, songsWithAudio]);

  //Load and play the song located at the requested index.
  //The method recalculates the true index whenever shuffle is active so we skip through the random order.
  const playSongAtIndex = useCallback(
    (index: number) => {
      if (songsWithAudio.length === 0) return;

      const actualIndex =
        shuffleOn && shuffledIndices
          ? shuffledIndices[index % shuffledIndices.length]
          : index % songsWithAudio.length;

      const songToPlay = songsWithAudio[actualIndex];
      if (!songToPlay?.audioUrl) return;

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }

      audioRef.current.src = songToPlay.audioUrl;
      audioRef.current.load();
      audioRef.current
        .play()
        .then(() => {
          setCurrentSong(songToPlay);
          setCurrentIndex(index % songsWithAudio.length);
          setPlaying(true);
        })
        .catch((err) => {
          console.error("Couldn't start to play song:", err);
          setPlaying(false);
        });
    },
    [songsWithAudio, shuffleOn, shuffledIndices],
  );

  // External controls exposed to pages. Each one delegates to playSongAtIndex so shuffle stays consistent.
  const play = useCallback(() => {
    if (currentSong) {
      audioRef.current?.play();
      setPlaying(true);
    } else {
      playSongAtIndex(0);
    }
  }, [currentSong, playSongAtIndex]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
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
    const newIndex = currentIndex - 1 < 0 ? songsWithAudio.length - 1 : currentIndex - 1;
    playSongAtIndex(newIndex);
  }, [currentIndex, songsWithAudio.length, playSongAtIndex]);

  // Reset playback when going to another playlistpage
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
    next,
    previous,
    hasSongs: songsWithAudio.length > 0,
  };
}
