import { useState, useEffect } from "react";
import type { Song } from "../types/Song";
import MainButton from "./MainButton";
import { HiChevronRight } from "react-icons/hi2";
import { useSidebar } from "../contexts/SidebarContext";

type Props = {
  songs: Song[];
  category: string;
  onSelect?: (song: Song) => void;
  loadMoreCount?: number;
};

/**
 * The SongList component da horizontally scrollable list of songs under a category header.
 * 
 * The component renders a categorized row of songs (for example "pop", "rock" etc.), 
 * with the songs displayed as a card showing the cover image, title and artist. The
 * list scrolls horizontally, making it ideal for browsing large music collections organized by genre.
 * 
 * Features:
 * - Horizontal scrolling layout for easy browsing
 * - Hover effects: cards scale up and show background on interaction
 * - Click handling: triggers onSelect callback when a song is clicked. onSelect gets
 * passed down from parent component (like SongBrowser).
 * 
 * Accessibility
 * - The songlist component uses Aria-labels to improve accessibility for screenreader users.
 * For example, each song button has an aria-label that describes the song title and artist.
 * - For horizontal scrolling container, a role="group" and aria-label is added to describe the group of songs.
 */
export default function SongList({
  songs,
  category,
  onSelect,
  loadMoreCount = 5,
}: Props) {
  const { isOpen } = useSidebar();
  
  // Use sidebar state to determine how many songs to show initially: 7 when closed, 5 when open
  const [songsToShow, setSongsToShow] = useState<Song[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  // Update songs to show when sidebar state changes or songs prop changes
  useEffect(() => {
    const initialCount = isOpen ? 5 : 7;
    if (!isExpanded) {
      setSongsToShow(songs.slice(0, initialCount));
    }
  }, [songs, isOpen, isExpanded]);

  // Progressive disclosure - load more from existing songs array
  const handleLoadMore = () => {
    const currentCount = songsToShow.length;
    const newSongs = songs.slice(0, currentCount + loadMoreCount);
    setSongsToShow(newSongs);
    
    // Mark as expanded if we've shown all songs
    if (newSongs.length >= songs.length) {
      setIsExpanded(true);
    }
  };

  const hasMoreSongs = songsToShow.length < songs.length;

  return (
    <div className="mt-1.5 md:mt-5 w-full">
      <div className="flex flex-col gap-1 mb-2">
        <h3 className="text-[#FFF6DF] flex text-2xl">{category.toUpperCase()}</h3>
        <div className="border-t border-[#FC517C] w-75 md:w-150" />
      </div>
      <div className="mt-1 md:mt-4 w-full">
        <div
          className="flex gap-1 md:gap-2 px-1 md:px-2 justify-start items-start w-full overflow-x-auto scrollbar-hide"
          role="group"
          aria-label={`Songs in ${category}`}
        >
          {/*Mapping each song in the list to show title, artist and cover*/}
          {songsToShow.map((song) => (
            <button
              key={song.id}
              type="button"
              onClick={() => onSelect?.(song)}
              // Aria-label for accessibility
              aria-label={`Select ${song.title} by ${song.artist}`}
              className="flex flex-col h-60 items-center rounded-xl transition-all duration-300 cursor-pointer hover:scale-110 hover:bg-[#1b1d1e] pt-3"
            >
              <img
                src={song.cover}
                alt={song.title}
                loading="lazy"
                className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-lg"
              />
              <span className="text-[#e7dfcc] uppercase text-center font-bold text-sm md:text-lg truncate w-32 md:w-48 font-sans mt-1 md:mt-3">
                {song.title}
              </span>
              <span className="text-[#a6a2a2] text-center text-xs md:text-base font-sans truncate w-32 md:w-48">
                {song.artist}
              </span>
            </button>
          ))}
          {/* Load More Button */}
          {hasMoreSongs && (
            <div className="flex flex-col h-60 items-center justify-center group">
              <MainButton
                icon={() => (
                  <HiChevronRight
                    size={42}
                    className="transition-transform duration-300 mr-0"
                    color="#FF7C2B"
                  />
                )}
                onClick={handleLoadMore}
                size="md"
                variant="plain"
                tone="pink"
                className="group-hover:scale-120 transition-transform duration-300"
                aria-label={`Load more ${category} songs`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
