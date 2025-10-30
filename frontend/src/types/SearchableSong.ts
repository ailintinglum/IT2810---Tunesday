import type { Song } from "@/types/Song";

// Definition of SearchableSong type that extends the Song type with optional artist and genre properties
export type SearchableSong = Song & {
  artist?: string;
  genre?: string;
};
