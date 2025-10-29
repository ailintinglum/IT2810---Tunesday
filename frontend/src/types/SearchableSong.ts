import type { Song } from "@/types/Song";

export type SearchableSong = Song & {
  artist?: string;
  genre?: string;
};
