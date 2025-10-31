import SongList from "@/components/SongList";
import type { Song } from "../types/Song";
import { useGroupedSongs } from "@/hooks/useGroupedSongs";
import { useMemo } from "react";
import React from "react";

/**
 * Props for the SongBrowser component
 * onSelect: Optional callback function when a song is selected
 * className: Optional additional CSS classes for styling
*/
interface SongBrowserProps {
  onSelect?: (song: Song) => void;
  className?: string;
}

// Memoized SongList to prevent unnecessary re-renders
const MemoizedSongList = React.memo(SongList);

/**
 * SongBrowser component for displaying and selecting songs
 * @param onSelect - Callback function for selecting a song
 * @param className - Optional additional CSS classes for styling
 * @returns JSX.Element
 */
export default function SongBrowser({ onSelect, className = "" }: SongBrowserProps) {

  // Fetch grouped songs using custom hook
  const { groupedSongs, loading, error } = useGroupedSongs();

  // Memoize rendered song groups to optimize performance
  const renderedGroups = useMemo(
    () =>
      Object.entries(groupedSongs).map(([category, categorySongs]) => (
        <MemoizedSongList key={category} songs={categorySongs} category={category} onSelect={onSelect} />
      )),
    [groupedSongs, onSelect]
  );

  // Handle loading state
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

  // Handle error state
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

  // Render the SongBrowser component with grouped songs
  return (
    <div className={["flex flex-col items-start w-full text-left", className].join(" ")}>
      {/* Render one SongList per genre */}
      {renderedGroups}
    </div>
  );
}