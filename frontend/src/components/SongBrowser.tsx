import { useState } from "react";
import { useSongGrouping, type FilterType } from "@/hooks/useSongGrouping";
import SongList from "@/components/SongList";
import FilterButton from "@/components/FilterButton";
import type { Song } from "../types/Song";
import { useSongs } from "@/hooks/useSongs";

interface SongBrowserProps {
  onSelect?: (song: Song) => void;
  className?: string;
}

// Render song groups by either genre or artist with the filter button to switch
export default function SongBrowser({ onSelect, className = "" }: SongBrowserProps) {
  const [filterType, setFilterType] = useState<FilterType>("genre");
  const { songs, loading, error } = useSongs();

  function toggleFilter() {
    setFilterType((p) => (p === "genre" ? "artist" : "genre"));
  }

  const groupedSongs = useSongGrouping(filterType, songs);

  if (loading) {
    return (
      <div
        className={[
          "flex flex-col items-center justify-center w-full text-center p-8",
          className,
        ].join(" ")}
      >
        <div className="text-[#FFF6DF] text-lg">Loading music...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={[
          "flex flex-col items-center justify-center w-full text-center p-8",
          className,
        ].join(" ")}
      >
        <div className="text-red-400 text-lg">Error loading songs</div>
        <div className="text-gray-400 text-sm mt-2">{error.message}</div>
      </div>
    );
  }

  return (
    <div className={["flex flex-col items-start w-full text-left", className].join(" ")}>
      <div className="self-end mt-3 mb-6">
        <FilterButton
          onToggle={toggleFilter}
          nextFilter={filterType === "genre" ? "Artist" : "Genre"} // label showing what the next mode will be
          currentFilter={filterType}
        />
      </div>

      {/* Render one SongList per grouping bucket */}
      {Object.entries(groupedSongs).map(([category, categorySongs]) => (
        <SongList key={category} songs={categorySongs} category={category} onSelect={onSelect} />
      ))}
    </div>
  );
}
