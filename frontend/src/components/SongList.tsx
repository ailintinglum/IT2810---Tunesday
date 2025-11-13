import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client";
import { GET_SONGS } from "../apollo/queries";
import type { Song } from "../types/Song";
import MainButton from "./MainButton";
import { HiChevronRight } from "react-icons/hi2";
import { useSidebar } from "../contexts/SidebarContext";

type Props = {
  genre: string; // Changed from songs + category to just genre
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
  genre,
  onSelect,
  loadMoreCount = 5,
}: Props) {
  const { isOpen } = useSidebar();
  
  // State for lazy loading
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Use sidebar state to determine initial count: 7 when closed, 5 when open
  const initialCount = isOpen ? 5 : 7;
  
  // True lazy loading with Apollo's fetchMore for this genre
  const { data, loading, fetchMore, refetch } = useQuery(GET_SONGS, {
    variables: {
      first: initialCount,
      offset: 0,
      filter: { genre }, // Use single genre field
    },
    notifyOnNetworkStatusChange: true,
  });

  // Update when sidebar state changes
  useEffect(() => {
    refetch({
      first: initialCount,
      offset: 0,
      filter: { genre },
    });
  }, [isOpen, initialCount, genre, refetch]);

  const songs = (data?.songs?.songs as Song[]) || [];
  const hasMoreSongsToLoad = songs.length < (data?.songs?.totalCount ?? 0);

  // Wheel event handler 
  const handleHorizontalScrollWheel = (e: React.WheelEvent) => {
    try {
      const absoluteXMovement = Math.abs(e.deltaX);
      const absoluteYMovement = Math.abs(e.deltaY);
      if (absoluteYMovement > absoluteXMovement) {
        e.preventDefault();
        if (typeof window !== "undefined" && window.scrollBy) {
          window.scrollBy({ top: e.deltaY, left: 0 });
        }
      }
    } catch {
      // 
    }
  };

  const horizontalScrollContainerClasses = "flex gap-1 md:gap-2 px-1 md:px-2 pr-2 justify-start items-start w-full overflow-x-auto scrollbar-hide";

  // True lazy loading function for loading more songs
  const handleLoadMore = async () => {
    if (loadingMore || !hasMoreSongsToLoad) return;

    setLoadingMore(true);
    try {
      await fetchMore({
        variables: {
          first: loadMoreCount,
          offset: songs.length,
          filter: { genre },
        },
        updateQuery: (previousResult, { fetchMoreResult }) => {
          if (!fetchMoreResult) return previousResult;

          return {
            ...previousResult,
            songs: {
              ...previousResult.songs,
              songs: [...previousResult.songs.songs, ...fetchMoreResult.songs.songs],
            },
          };
        },
      });
    } catch (err) {
      console.error(`Error loading more ${genre} songs:`, err);
    } finally {
      setLoadingMore(false);
    }
  };

  const renderContent = () => {
    // Loading state
    if (loading && songs.length === 0) {
      return (
        <div className={horizontalScrollContainerClasses} onWheel={handleHorizontalScrollWheel}>
          {Array.from({ length: initialCount }, (_, index) => (
            <div key={index} className="w-28 h-48 md:w-36 md:h-60 bg-gray-800 animate-pulse rounded-lg" />
          ))}
        </div>
      );
    }

    
    return (
      <div
        className={horizontalScrollContainerClasses}
        role="group"
        aria-label={`Songs in ${genre}`}
        onWheel={handleHorizontalScrollWheel}
      >
        {songs.map((song: Song) => (
          <button
            key={song.id}
            type="button"
            onClick={() => onSelect?.(song)}
            aria-label={`Select ${song.title} by ${song.artist}`}
            className="flex flex-col h-48 md:h-60 items-center rounded-xl transition-all duration-300 cursor-pointer hover:scale-110 hover:bg-[#1b1d1e] pt-2 md:pt-3"
          >
            <img
              src={song.cover}
              alt={song.title}
              loading="lazy"
              className="w-28 h-28 md:w-36 md:h-36 object-cover rounded-lg"
            />
            <span className="text-[#e7dfcc] text-center text-sm md:text-lg truncate w-32 md:w-48 font-sans mt-1 md:mt-3">
              {song.title}
            </span>
            <span className="text-[#767676] text-center text-xs md:text-base font-sans truncate w-32 md:w-48">
              {song.artist}
            </span>
          </button>
        ))}

        {hasMoreSongsToLoad && (
          <div className="flex flex-col h-48 md:h-60 items-center justify-center pl-3 md:pl-4">
            <MainButton
              icon={() => (
                <HiChevronRight
                  size={32}
                  className={`transition-transform duration-300 ${
                    loadingMore ? "animate-pulse" : ""
                  }`}
                  color="#FF7C2B"
                />
              )}
              onClick={handleLoadMore}
              disabled={loadingMore}
              size="sm"
              variant="plain"
              tone="pink"
              className="transition-transform duration-300 hover:translate-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={`Load more ${genre} songs`}
            />
            {loadingMore && <span className="text-xs text-gray-400 mt-1">Loading...</span>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`mt-5 md:mt-8 w-full ${!isOpen ? "xl:ml-8" : ""}`}>
      <div className="flex flex-col gap-1 mb-3 md:mb-4">
        <h3 className="text-[#FFF6DF] text-2xl">{genre.toUpperCase()}</h3>
        <div className="border-t border-[#FC517C] w-75 md:w-150" />
      </div>
      <div className="mt-4 md:mt-6">
        {renderContent()}
      </div>
    </div>
  );
}
