import type { TopSongStats } from "@/types/Stats";

interface TopSongCardProps {
  song: TopSongStats;
}
/**
 * The TopSongCard component displays a compact, visually appealing card for a single top song
 * by showing the songs cover image, title and artist.
 *
 * Features:
 * - Alternative text for cover images for accessibility, for exampe alt={song.title}.
 *
 * @param song - The top song statistics to display
 * @returns A card layout showing the song's cover image, title, and artist
 */
export function TopSongCard({ song }: TopSongCardProps) {
  return (
    <article
      className="flex flex-row items-start gap-5"
      aria-label={`${song.title} by ${song.artist}`}
    >
      <figure className="h-30 w-30 rounded-md overflow-hidden bg-neutral-700 flex-shrink-0 shadow-lg">
        {song.cover ? ( //Displayes the songs cover, artist and title
          <img src={song.cover} alt={song.title} className="h-full w-full object-cover" />
        ) : null}
      </figure>
      <section className="flex flex-col cursor-default">
        <h3 className="text-xl font-sans font-bold text-[#d8d1c1] leading-tight">{song.title}</h3>
        <p className="text-lg font-sans font-bold text-[#767676] leading-tight">{song.artist}</p>
        {song.year ? (
          <p className="text-base text-[#FFF6DF]/60 leading-tight">{song.year}</p>
        ) : null}
      </section>
    </article>
  );
}
