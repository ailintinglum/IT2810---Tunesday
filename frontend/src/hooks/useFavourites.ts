import { useEffect, useState } from "react";
import type { Song } from "@/types/Song";

export function useFavourites() {
  const [favourites, setFavourites] = useState<Song[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("favourites");
    if (stored) {
      setFavourites(JSON.parse(stored));
    }
  }, []);

  // Save whenever it changes
  useEffect(() => {
    localStorage.setItem("favourites", JSON.stringify(favourites));
  }, [favourites]);

  const toggleFavourite = (song: Song) => {
    setFavourites((prev) => {
      const exists = prev.some((s) => s.id === song.id);
      if (exists) {
        return prev.filter((s) => s.id !== song.id);
      } else {
        return [...prev, song];
      }
    });
  };

  const isFavorited = (songId: string) =>
    favourites.some((s) => s.id === songId);

  return { favourites, toggleFavourite, isFavorited };
}
