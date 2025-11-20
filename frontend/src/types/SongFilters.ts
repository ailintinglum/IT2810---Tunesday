// Definition of types related to song filtering and sorting

// Input type for filtering songs based on various criteria
export type SongFilterInput = {
  search?: string;
  genre?: string;
  artist?: string;
  genres?: string[];
  artists?: string[];
  year?: number;
};

// Definition of fields that can be used for sorting songs
export type SongSortField = "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR";

// Input type for sorting songs based on a specific field and order
export type SongSortInput = {
  field?: SongSortField;
  order?: "ASC" | "DESC";
};

// Definition of sorting modes for songs
export type SongSortMode = "BEST_MATCH" | "TITLE_ASC";

// Definition of a filter option with its value and count
export type FilterOption = {
  value: string;
  count: number;
};

// Definition of available filter options for songs
export type SongFilterOptions = {
  year: number | undefined;
  artists: FilterOption[];
  genres: FilterOption[];
};
