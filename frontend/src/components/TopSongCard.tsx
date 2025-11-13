import type { TopSongStats } from "@/types/Stats";

interface TopSongCardProps {
  song: TopSongStats;
}
/**
 * The TopSongCard component displays a compact, visually appealing card for a single top song
 * by showing the songs cover image, title and artist.
 *
 * Features:
 * - alternative text for cover images for accessibility, for exampe alt={song.title}.
 *
 * @param song - The top song statistics to display
 * @returns A card layout showing the song's cover image, title, and artist
 */
export function TopSongCard({ song }: TopSongCardProps) {
  return (
    <div className="flex flex-row items-start gap-5">
      <div className="h-30 w-30 rounded-md overflow-hidden bg-neutral-700 flex-shrink-0 shadow-lg">
        {song.cover ? (
          <img src={song.cover} alt={song.title} className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex flex-col cursor-default">
        <div className="text-xl font-sans font-bold  text-[#d8d1c1] leading-tight">
          {song.title}
        </div>
        <div className="text-lg text-[#767676] leading-tight">{song.artist}</div>
        {song.year ? (
          <div className="text-base text-[#FFF6DF]/60 leading-tight">{song.year}</div>
        ) : null}
      </div>
    </div>
  );
}
