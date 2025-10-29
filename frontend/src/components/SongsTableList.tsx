import { useCallback, useEffect, useMemo, useState } from "react";
import SongTableHeader, { type SongTableColumn, type SortOption } from "./SongTableHeader";
import type { Song } from "../types/Song";
import type { SongSortMode, SongSortField } from "../types/SongFilters";

type Props = {
  songs?: Song[];
  loading?: boolean;
  error?: { message?: string } | null;
  onSelect?: (song: Song) => void;
  className?: string;
  sortMode?: SongSortMode;
  onSortChange?: (mode: SongSortMode) => void;
  sortField?: SongSortField | null;
  onSortFieldChange?: (field: SongSortField | null) => void;
};

const SORTABLE_COLUMNS: SongTableColumn[] = ["TITLE", "ARTIST", "ALBUM", "GENRE"];

const isSortableColumn = (value: unknown): value is SongTableColumn =>
  typeof value === "string" && SORTABLE_COLUMNS.includes(value as SongTableColumn);

const PROPERTY_MAP: Record<SongTableColumn, keyof Song> = {
  TITLE: "title",
  ARTIST: "artist",
  ALBUM: "album",
  GENRE: "genre",
};

export default function SongsTableList({
  songs = [],
  loading,
  error,
  onSelect,
  className = "",
  sortMode,
  onSortChange,
  sortField,
  onSortFieldChange,
}: Props) {
  const errorMessage = error?.message;

  const [internalSortMode, setInternalSortMode] = useState<SongSortMode>(
    sortMode ?? "BEST_MATCH",
  );
  const [internalSortField, setInternalSortField] = useState<SongSortField | null>(
    sortField ?? null,
  );

  const resolvedSortMode = sortMode ?? internalSortMode;
  const resolvedSortField = sortField ?? internalSortField ?? null;
  const isControlledSort = sortMode !== undefined || sortField !== undefined;

  useEffect(() => {
    if (sortMode !== undefined) {
      setInternalSortMode(sortMode);
    }
  }, [sortMode]);

  useEffect(() => {
    if (sortField !== undefined) {
      setInternalSortField(sortField);
    }
  }, [sortField]);

  const setSortModeValue = useCallback(
    (mode: SongSortMode) => {
      if (sortMode === undefined) {
        setInternalSortMode(mode);
      }
      onSortChange?.(mode);
    },
    [sortMode, onSortChange],
  );

  const setSortFieldValue = useCallback(
    (field: SongSortField | null) => {
      if (sortField === undefined) {
        setInternalSortField(field);
      }
      onSortFieldChange?.(field);
    },
    [sortField, onSortFieldChange],
  );

  const handleOptionSelect = useCallback(
    (column: SongTableColumn, option: SortOption) => {
      if (option === "BEST_MATCH") {
        setSortModeValue("BEST_MATCH");
        setSortFieldValue(null);
        return;
      }

      if (column === "TITLE") {
        setSortModeValue("TITLE_ASC");
        setSortFieldValue("TITLE");
        return;
      }

      setSortModeValue("BEST_MATCH");
      setSortFieldValue(column);
    },
    [setSortModeValue, setSortFieldValue],
  );

  const displayedSongs = useMemo(() => {
    if (isControlledSort) return songs;

    const targetColumn = isSortableColumn(internalSortField)
      ? internalSortField
      : internalSortMode === "TITLE_ASC"
      ? "TITLE"
      : null;

    if (!targetColumn) return songs;

    const property = PROPERTY_MAP[targetColumn];

    return [...songs].sort((a, b) => {
      const aValue = a[property];
      const bValue = b[property];

      if (typeof aValue === "number" && typeof bValue === "number") {
        return aValue - bValue;
      }

      const safeA = typeof aValue === "string" ? aValue : aValue ?? "";
      const safeB = typeof bValue === "string" ? bValue : bValue ?? "";

      return String(safeA).localeCompare(String(safeB), undefined, { sensitivity: "base" });
    });
  }, [songs, isControlledSort, internalSortField, internalSortMode]);

  return (
    <div className={className}>
      <SongTableHeader
        activeSortMode={resolvedSortMode}
        activeSortField={resolvedSortField}
        onOptionSelect={handleOptionSelect}
      />

      {loading ? (
        <div className="mt-8 text-center text-[#FFF6DF]/70">Loading…</div>
      ) : errorMessage ? (
        <div className="mt-8 text-center text-red-400">Error: {errorMessage}</div>
      ) : songs.length === 0 ? (
        <div className="mt-10 text-center italic text-[#FFF6DF]/70">
          <div className="mb-8 h-px w-full bg-[#FC517C]" />
          No songs found.
        </div>
      ) : (
        <ul className="mt-2">
          {displayedSongs.map((song) => (
            <li key={song.id} className="border-b border-[#FC517C] last:border-b-0">
              <button
                type="button"
                onClick={() => onSelect?.(song)}
                className="grid w-full grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)] items-center gap-4 py-3 text-left transition hover:bg-white/5"
              >
                <div className="flex items-center gap-5">
                  <img
                    src={song.cover}
                    alt=""
                    className="h-10 w-10 rounded-md bg-[#242424] object-cover"
                  />
                  <span className="text-[#FFF6DF]">{song.title}</span>
                </div>
                <div className="text-[#FFF6DF]">{song.artist ?? "—"}</div>
                <div className="hidden text-[#FFF6DF] md:block">{song.album ?? "—"}</div>
                <div className="hidden text-[#FFF6DF] md:block">{song.genre ?? "—"}</div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
