import SongList from "@/components/SongList";
import type { Song } from "../types/Song";
import { useGroupedSongs } from "@/hooks/useGroupedSongs";
import { useMemo } from "react";
import React from "react";

interface SongBrowserProps {
  onSelect?: (song: Song) => void;
  className?: string;
}

const MemoizedSongList = React.memo(SongList);

// Render song groups by genre
export default function SongBrowser({ onSelect, className = "" }: SongBrowserProps) {
  const { groupedSongs, loading, error } = useGroupedSongs();

  const renderedGroups = useMemo(
    () =>
      Object.entries(groupedSongs).map(([category, categorySongs]) => (
        <MemoizedSongList key={category} songs={categorySongs} category={category} onSelect={onSelect} />
      )),
    [groupedSongs, onSelect]
  );

  if (loading) {
    return (
      <div
        className={[
          "flex flex-col items-center justify-center w-full text-center p-2 md:p-8",
          className,
        ].join(" ")}
      >
        <div className="text-[#FFF6DF] text-lg" role="status" aria-live="polite">Loading music...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={[
          "flex flex-col items-center justify-center w-full text-center p-2 md:p-8",
          className,
        ].join(" ")}
      >
        <div className="text-red-400 text-lg">Error loading songs</div>
        <div className="text-gray-400 text-sm mt-0 md:mt-2">{error.message}</div>
      </div>
    );
  }

  return (
    <div className={["flex flex-col items-start w-full text-left", className].join(" ")}>
      {/* Render one SongList per genre */}
      {renderedGroups}
    </div>
  );
}