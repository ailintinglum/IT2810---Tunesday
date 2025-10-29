export type SongFilterInput = {
  search?: string;
  genre?: string;
  artist?: string;
  genres?: string[];
  artists?: string[];
  year?: number;
};

export type SongSortField = "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR";

export type SongSortInput = {
  field?: SongSortField;
  order?: "ASC" | "DESC";
};

export type SongSortMode = "BEST_MATCH" | "TITLE_ASC";

export type FilterOption = {
  value: string;
  count: number;
};

export type SongFilterOptions = {
  artists: FilterOption[];
  genres: FilterOption[];
};
