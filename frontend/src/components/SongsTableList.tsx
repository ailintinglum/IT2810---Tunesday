import { useCallback, useEffect, useMemo, useState } from "react";
import { X, Heart } from "lucide-react";
import SongTableHeader, { type SongTableColumn, type SortOption } from "./SongTableHeader";
import type { Song } from "@/types/Song";
import type { SongSortMode, SongSortField } from "@/types/SongFilters";

/**
 * The SongTableList component renders a sortable table of songs and higlights the currently playing song.
 * It integrates with `SongTableHeader`to allow sorting by Title, artist, album and genre.
 *
 * Features:
 * - Highlights which song is playing by applying a different background to that song. Uses activeSongId for this
 * - Each row is a button to allow keyboard navigation and selection of songs for accessibility
 * - Active song rows use `aria-current="true"` to indicate the currently playing song
 * - Uses useMemo to sort songs locally only when necessary for optimization
 * - Uses `useCallback` to memoize event handlers and prevent unnecessary re-renders
 *
 */
type Props = {
  songs?: Song[];
  loading?: boolean;
  error?: { message?: string } | null;
  onSelect?: (song: Song) => void;
  className?: string;
  emptyStateMessage?: string;
  sortMode?: SongSortMode;
  onSortChange?: (mode: SongSortMode) => void;
  sortField?: SongSortField | null;
  onSortFieldChange?: (field: SongSortField | null) => void;
  activeSongId?: string | null;
  showRemoveButton?: boolean;
  onRemoveSong?: (song: Song) => void;
  removeButtonIcon?: "heart" | "x";
  removeButtonLabel?: string;
};

const PROPERTY_MAP: Record<SongTableColumn, keyof Song> = {
  TITLE: "title",
  ARTIST: "artist",
  ALBUM: "album",
  GENRE: "genre",
};

// Helper to get year value, fallback to 0 if missing or invalid
function getYear(song: Song): number {
  const year = song.year;
  if (typeof year === "number") return year;
  if (typeof year === "string") {
    const parsed = parseInt(year, 10);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export default function SongsTableList({
  songs = [],
  loading,
  error,
  onSelect,
  className = "",
  emptyStateMessage = "No songs available yet.",
  sortMode,
  onSortChange,
  sortField,
  onSortFieldChange,
  activeSongId,
  showRemoveButton = false,
  onRemoveSong,
  removeButtonIcon = "x",
  removeButtonLabel = "Remove from playlist",
}: Props) {
  // sort state mirrors props when supplied so the caller can either fully manage sorting or not
  const [internalSortMode, setInternalSortMode] = useState<SongSortMode>(sortMode || "DEFAULT");
  const [internalSortField, setInternalSortField] = useState<SongSortField | null>(
    sortField || null,
  );

  const resolvedSortMode = sortMode || internalSortMode;
  const resolvedSortField = sortField || internalSortField;

  // Syncronize internal sort state with props when parent controls sorting
  useEffect(() => {
    if (sortMode !== undefined) setInternalSortMode(sortMode);
    if (sortField !== undefined) setInternalSortField(sortField);
  }, [sortMode, sortField]);

  // Updates sort mode and uses internal state if parent doesn't control sorting
  const setSortModeValue = useCallback(
    (mode: SongSortMode) => {
      if (sortMode === undefined) {
        setInternalSortMode(mode);
      }
      onSortChange?.(mode);
    },
    [sortMode, onSortChange],
  );

  // Updates sort field 
  const setSortFieldValue = useCallback(
    (field: SongSortField | null) => {
      if (sortField === undefined) {
        setInternalSortField(field);
      }
      onSortFieldChange?.(field);
    },
    [sortField, onSortFieldChange],
  );

  // Handles column header clicks to change sorting and maps UI selections to sort state
  const handleOptionSelect = useCallback(
    (column: SongTableColumn, option: SortOption) => {
      if (option === "DEFAULT") {
        setSortModeValue("DEFAULT");
        setSortFieldValue(null);
        return;
      }

      if (column === "TITLE") {
        setSortModeValue("ALPHABETICAL");
        setSortFieldValue("TITLE");
        return;
      }

      setSortModeValue("DEFAULT");
      setSortFieldValue(column);
    },
    [setSortModeValue, setSortFieldValue],
  );

  // Decide which set of songs to render. If parent controls sorting we keep their order, otherwise we sort locally
  const displayedSongs = useMemo(() => {
    if (sortMode !== undefined || sortField !== undefined) return songs;

    // Sort by year if sortField is 'YEAR'
    if (internalSortField === "YEAR") {
      return [...songs].sort((a, b) => getYear(b) - getYear(a)); // Descending: newest first
    }

    const targetColumn =
      internalSortMode === "ALPHABETICAL"
        ? "TITLE"
        : internalSortField && internalSortField in PROPERTY_MAP
          ? (internalSortField as SongTableColumn)
          : null;

    if (!targetColumn) return songs;

    const property = PROPERTY_MAP[targetColumn];

    return [...songs].sort((a, b) => {
      const aValue = a[property];
      const bValue = b[property];

      if (typeof aValue === "number" && typeof bValue === "number") {
        return aValue - bValue;
      }

      const safeA = typeof aValue === "string" ? aValue : (aValue ?? "");
      const safeB = typeof bValue === "string" ? bValue : (bValue ?? "");

      return String(safeA).localeCompare(String(safeB), undefined, { sensitivity: "base" });
    });
  }, [songs, sortMode, sortField, internalSortField, internalSortMode]);

  return (
    <section className={className} aria-label="Song table list">
      {/* Header  */}
      <SongTableHeader
        activeSortMode={resolvedSortMode}
        activeSortField={resolvedSortField}
        onOptionSelect={handleOptionSelect}
      />

      {loading ? (
        // Waiting state keeps the layout stable while data comes in
        <p className="mt-8 text-center text-[#FFF6DF]/70">Loading…</p>
      ) : error?.message ? (
        // API errors shows to the user so it is easier to see
        <div className="mt-8 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm font-sans text-center px-3 py-2">
          Failed to load songs from database
        </div>
      ) : songs.length === 0 ? (
        // empty state avoids an blank area when filters remove all songs
        <article className="mt-10 text-center italic text-[#FFF6DF]/70">
          <p>{emptyStateMessage}</p>
        </article>
      ) : (
        <ul className="mt-0" role="list" aria-label="Song table list">
          {displayedSongs.map((song) => {
            const isActive = activeSongId === song.id;
            const softShade = isActive ? "text-[#FFC2D1]" : "text-[#FFF6DF]";
            // Each row is a button so users can trigger playback. the active row is different from the others so that a user know which song that is being played
            return (
              <li
                key={song.id}
                className="border-b border-[#FC517C] last:border-b-0 transition-colors"
              >
                <div
                  className={`group flex items-center w-full transition-colors ${
                    isActive ? "bg-[#FC517C]/10 hover:bg-[#FC517C]/10" : "hover:bg-white/5"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect?.(song)}
                    aria-current={isActive ? "true" : undefined}
                    className="grid flex-1 grid-cols-[1fr] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)] items-start gap-2 md:gap-4 py-3 text-left cursor-pointer pl-0"
                  >
                    {/* Desktop layout has separate columns */}
                    <span className="hidden md:flex items-center gap-5 pr-2">
                      <img
                        src={song.cover}
                        alt=""
                        className="h-10 w-10 rounded-md bg-[#242424] object-cover"
                      />
                      <span className={`font-sans font-bold ${softShade}`}>{song.title}</span>
                    </span>

                    {/* Mobile layout is a single column with stacked title/artist */}
                    <span className="flex items-center gap-5 pr-2 md:hidden">
                      <img
                        src={song.cover}
                        alt=""
                        className="h-10 w-10 rounded-md bg-[#242424] object-cover shrink-0"
                      />
                      <div className="flex flex-col">
                        <span className={`font-sans font-bold ${softShade}`}>{song.title}</span>
                        <span className="font-sans text-[#FFF6DF]/60 text-sm">
                          {song.artist ?? "—"}
                        </span>
                      </div>
                    </span>
                    <span className={`hidden md:block font-sans ${softShade} text-left`}>
                      {song.artist ?? "—"}
                    </span>
                    <span className={`hidden md:block font-sans text-left ${softShade}`}>
                      {song.album ?? "—"}
                    </span>
                    <span className={`hidden md:block font-sans text-left ${softShade}`}>
                      {song.genre ?? "—"}
                    </span>
                  </button>
                  {showRemoveButton && (
                    <button
                      type="button"
                      className={`opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity p-2 mr-2 rounded shrink-0 ${
                        removeButtonIcon === "heart"
                          ? "hover:bg-[#FC517C]/20 text-[#FC517C] hover:text-[#FC517C]/80"
                          : "hover:bg-red-500/20 text-red-400 hover:text-red-300"
                      }`}
                      aria-label={`${removeButtonLabel} ${song.title}`}
                      title={`${removeButtonLabel} ${song.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveSong?.(song);
                      }}
                    >
                      {removeButtonIcon === "heart" ? (
                        <Heart size={24} fill="currentColor" />
                      ) : (
                        <X size={24} />
                      )}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
