import { useSongGrouping, type FilterType } from "@/hooks/useSongGrouping";
import SongList from "@/components/SongList";
import type { Song } from "../types/Song";
import { useSongs } from "@/hooks/useSongs";

interface SongBrowserProps {
  onSelect?: (song: Song) => void;
  className?: string;
  filterType: FilterType;

}

// Render song groups by either genre or artist with the filter button to switch
export default function SongBrowser({ onSelect, className = "", filterType }: SongBrowserProps) {

  const { songs, loading, error } = useSongs();


  const groupedSongs = useSongGrouping(filterType, songs);

  if (loading) {
    return (
      <div
        className={[
          "flex flex-col items-center justify-center w-full text-center p-2 md: p-8",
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
          "flex flex-col items-center justify-center w-full text-center p-2 md: p-8",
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
      {/* Render one SongList per grouping bucket */}
      {Object.entries(groupedSongs).map(([category, categorySongs]) => (
        <SongList key={category} songs={categorySongs} category={category} onSelect={onSelect} />
      ))}
    </div>
  );
}