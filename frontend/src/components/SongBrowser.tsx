import SongList from "@/components/SongList";
import type { Song } from "@/types/Song";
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

// Define the genres we want to display on the homepage - matches actual database genres
const HOMEPAGE_GENRES = ["Pop", "Rock", "EDM", "Alternative", "Indie", "Pop Rock", "Hip-Hop", "Electronic", "Reggaeton", "J-Pop", "K-Pop"];

// Memoized SongList to prevent unnecessary re-renders
const MemoizedSongList = React.memo(SongList);

/**
 * SongBrowser component for displaying and selecting songs
 * Uses true lazy loading where each SongList fetches its own data by genre
 * Uses true lazy loading where each SongList fetches its own data by genre
 * @param onSelect - Callback function for selecting a song
 * @param className - Optional additional CSS classes for styling
 * @returns JSX.Element
 */
export default function SongBrowser({ onSelect, className = "" }: SongBrowserProps) {
  // Render the SongBrowser component with genre-based SongLists
  // Render the SongBrowser component with genre-based SongLists
  return (
    <section
      className={["flex flex-col items-start w-full text-left", className].join(" ")}
      aria-label="Song browser by genre"
    >
      {/* Render one SongList per genre - each will lazy load its own data */}
      {HOMEPAGE_GENRES.map((genre, rowIndex) => (
        <MemoizedSongList
          key={genre}
          genre={genre}
          onSelect={onSelect}
          rowIndex={rowIndex}
          totalRows={HOMEPAGE_GENRES.length}
        />
      ))}
    </section>
  );
}
