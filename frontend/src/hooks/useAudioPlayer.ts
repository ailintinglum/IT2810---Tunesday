import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useMutation } from "@apollo/client";
import type { Song } from "@/types/Song";
import { LOG_PLAY } from "@/apollo/queries";

export function useAudioPlayer(songs: Song[], shuffleOn: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [logPlay] = useMutation(LOG_PLAY);

  useEffect(() => {
    if (!currentSong) return;

    const parts = currentSong.duration?.split(":").map(Number);
    const sec =
      parts && parts.length === 2 && parts.every((n) => Number.isFinite(n))
        ? parts[0] * 60 + parts[1]
        : 0;

    logPlay({
      variables: {
        songId: currentSong.id,
        durationSec: sec,
      },
    });
  }, [currentSong, logPlay]);

  const songsWithAudio = useMemo(
    () => songs.filter((s) => !!s.audioUrl),
    [songs]
  );

  // Create shuffled order
  const shuffledIndices = useMemo(() => {
    if (!shuffleOn) return null;

    const indices = songsWithAudio.map((_, i) => i);

    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    return indices;
  }, [shuffleOn, songsWithAudio]);

  const playSongAtIndex = useCallback(
    (index: number) => {
      if (songsWithAudio.length === 0) return;

      const actualIndex = shuffleOn && shuffledIndices
          ? shuffledIndices[index % shuffledIndices.length]
          : index % songsWithAudio.length;

      const songToPlay = songsWithAudio[actualIndex];

      if (!songToPlay || !songToPlay.audioUrl) return;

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
          console.error("Couldn't start to play song", err);
        });
    },
    [songsWithAudio, shuffleOn, shuffledIndices]
  );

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