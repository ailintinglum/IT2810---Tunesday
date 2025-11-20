import { useState, useMemo } from "react";
import { useQuery } from "@apollo/client";
import { GET_SONGS } from "@/apollo/queries";
import type { Song } from "@/types/Song";
import MainButton from "./MainButton";
import { HiChevronRight } from "react-icons/hi2";

/**
 * The SongList component renders a horizontally scrollable list of songs under a category header.
 *
 * The component renders a categorized row of songs (for example "Pop", "Rock" etc.),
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

type Props = {
  genre: string;
  onSelect?: (song: Song) => void;
  loadMoreBatchSize?: number;
  rowIndex?: number;
  totalRows?: number;
};

// State for not showing duplicates when loading
const uniqueSongsById = (songs: Song[]) => {
  const seen = new Set<string>();
  const unique: Song[] = [];

  for (const song of songs) {
    if (!song || !song.id || seen.has(song.id)) continue;
    seen.add(song.id);
    unique.push(song);
  }

  return unique;
};

export default function SongList({
  genre,
  onSelect,
  loadMoreBatchSize = 7,
  rowIndex = 0,
  totalRows = 0,
}: Props) {

  // State for lazy loading
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadOperationsCount, setLoadOperationsCount] = useState(0);
  const maxLoadOperations = 4;

  // Always show 7 songs from the start
  const initialCount = 7;

  // True lazy loading with Apollo's "fetchMore" for this genre
  const { data, loading, error, fetchMore } = useQuery(GET_SONGS, {
    variables: {
      first: initialCount,
      offset: 0,
      filter: { genre }, // Use single genre field
    },
    notifyOnNetworkStatusChange: true,
  });

  const rawSongs = useMemo(() => (data?.songs?.songs as Song[]) || [], [data?.songs?.songs]);
  const songs = useMemo(() => uniqueSongsById(rawSongs), [rawSongs]);
  const totalCount = data?.songs?.totalCount ?? 0;
  const hasMore = songs.length < totalCount && loadOperationsCount < maxLoadOperations;

  // True lazy loading function that only loads more songs 4 times max
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore || loadOperationsCount >= maxLoadOperations) return;

    setLoadingMore(true);
    try {
      await fetchMore({
        variables: {
          first: loadMoreBatchSize,
          offset: songs.length,
          filter: { genre },
        },
        updateQuery: (previousResult, { fetchMoreResult }) => {
          if (!fetchMoreResult) return previousResult;

          const previousSongs = (previousResult?.songs?.songs as Song[]) || [];
          const newSongs = (fetchMoreResult?.songs?.songs as Song[]) || [];

          return {
            ...previousResult,
            songs: {
              ...previousResult.songs,
              ...fetchMoreResult.songs,
              songs: uniqueSongsById([...previousSongs, ...newSongs]),
            },
          };
        },
      });
      
      // Increase the load more counter
      setLoadOperationsCount((prev) => prev + 1);
    } catch (err) {
      console.error(`Error loading more ${genre} songs:`, err);
    } finally {
      setLoadingMore(false);
    }
  };

  const listClassNames =
    "flex gap-1 md:gap-2 px-1 md:px-2 justify-start items-start w-full overflow-x-auto overflow-y-hidden scrollbar-hide";

    //For keyboard users
  const focusSongButton = (targetRow: number, songIndex: number) => {
    if (songIndex < 0) return false;
    if (typeof document === "undefined") return false;
    const rowElement = document.querySelector<HTMLElement>(`[data-song-row="${targetRow}"]`);
    if (!rowElement) return false;
    const buttons = Array.from(
      rowElement.querySelectorAll<HTMLButtonElement>("button[data-song-index]"),
    );
    if (buttons.length === 0) return false;

    const exactMatch = buttons.find((btn) => Number(btn.dataset.songIndex) === songIndex);
    if (!exactMatch) return false;
    exactMatch.focus();
    return true;
  };

  //For keyboard-users
  const handleSongKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, songIndex: number) => {
    switch (event.key) {
      case "ArrowRight":
        if (focusSongButton(rowIndex, songIndex + 1)) event.preventDefault();
        break;
      case "ArrowLeft":
        if (focusSongButton(rowIndex, songIndex - 1)) event.preventDefault();
        break;
      case "ArrowDown": {
        if (!totalRows || rowIndex >= totalRows - 1) break;
        if (focusSongButton(Math.min(rowIndex + 1, totalRows - 1), songIndex)) {
          event.preventDefault();
        }
        break;
      }
      case "ArrowUp":
        if (rowIndex <= 0) break;
        if (focusSongButton(Math.max(rowIndex - 1, 0), songIndex)) {
          event.preventDefault();
        }
        break;
      default:
        break;
    }
  };

  const handleHorizontalScroll = (e: React.WheelEvent<HTMLElement>) => {
    try {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absY > absX) {
        e.preventDefault();
        if (typeof window !== "undefined" && window.scrollBy) {
          window.scrollBy({ top: e.deltaY, left: 0 });
        }
      }
    } catch {
      // ignore
    }
  };

  const renderContent = () => {
    // Error message for if it could not load any songlists from the database
    if (error) {
      return (
        <div className="p-2 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm font-sans text-center">
          Failed to load {genre.toLowerCase()} songs from database
        </div>
      );
    }

    // Loading state that keeps a visual skeleton and layout in place
    if (loading && songs.length === 0) {
      return (
        <ul className={listClassNames}>
          {Array.from({ length: initialCount }, (_, index) => (
            <li key={index} className="w-28 h-60 md:w-36 bg-gray-800 animate-pulse rounded-lg" />
          ))}
        </ul>
      );
    }

    // Success state
    return (
      <ul
        className={listClassNames}
        role="list"
        aria-label={`Songs in ${genre}`}
        onWheel={handleHorizontalScroll}
        data-song-row={rowIndex}
      >
        {songs.map((song: Song, songIndex) => (
          <li key={song.id}>
            <button
              type="button"
              onClick={() => onSelect?.(song)}
              aria-label={`Select ${song.title} by ${song.artist}`}
              className="flex flex-col h-60 items-center rounded-xl transition-all duration-300 cursor-pointer hover:scale-110 hover:bg-[#1b1d1e] pt-3"
              data-song-index={songIndex}
              onKeyDown={(event) => handleSongKeyDown(event, songIndex)}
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
          </li>
        ))}
        {hasMore && (
          <li className="flex flex-col h-60 items-center justify-center">
            <MainButton
              sizeClassName="h-15 w-15" // size of sideways scroll button
              icon={() => (
                <HiChevronRight
                  size={42}
                  className={[
                    "transition-transform duration-300 mr-0 origin-center",
                    loadingMore
                      ? "animate-button-pulse-scale"
                      : "group-hover:animate-button-pulse-scale group-hover:scale-125",
                  ].join(" ")}
                  color="#FF7C2B"
                />
              )}
              onClick={handleLoadMore}
              disabled={loadingMore}
              size="md"
              variant="plain"
              tone="pink"
              className="group transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110"
              aria-label={`Load more ${genre} songs`}
            />
            {loadingMore && <span className="text-xs text-gray-400 mt-1">Loading...</span>}
          </li>
        )}
      </ul>
    );
  };

  return (
    <section
      className={`${rowIndex === 0 ? "mt-10" : "-mt-8"} md:mt-5 w-full`}
      aria-label={`${genre} song list`}
    >
      <header className="flex flex-col gap-1 mb-2">
        <h3 className="text-[#FFF6DF] text-2xl">{genre.toUpperCase()}</h3>
        <hr className="border-t border-[#FC517C] w-75 md:w-150" />
      </header>
      <section className="mt-4 md:mt-6 w-full">{renderContent()}</section>
    </section>
  );
}
