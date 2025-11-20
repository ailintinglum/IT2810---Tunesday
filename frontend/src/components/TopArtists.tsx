interface ArtistStat {
  artist: string;
  cover?: string | null;
}

interface TopArtistsListProps {
  artists: ArtistStat[];
}

/**
 * The TopArtist component renders a list of the 3 top listened to artists in a compact, visually organized layout.
 * Each of the artists is displayed with their cover image and name.
 * If a cover image is missing, a placeholder text is shown.
 *
 * Features:
 * - Each image has an alt text using the artists name for screen readers for accessibility.
 *
 * @param artists - Array of artist statistics to display
 * @returns A grid layout of top artists with their cover images and names
 */
export function TopArtistsList({ artists }: TopArtistsListProps) {
  // Filter out null/undefined entries to prevent crashes
  const validArtists = artists.filter((artistStat) => artistStat != null);
  
  return (
    <section className="flex flex-row flex-wrap gap-14 ml-3" aria-label="Top artists">
      {/*Maps each artist to show cover img and name*/}
      {validArtists.map((artistStat, idx) => (
        <article
          key={idx}
          className="flex flex-col items-center w-[90px]"
          aria-label={artistStat.artist}
        >
          <figure className="h-30 w-30 rounded-md overflow-hidden bg-neutral-700 shadow-lg mb-3 flex items-center justify-center cursor-default">
            {artistStat.cover ? (
              <img
                src={artistStat.cover}
                alt={artistStat.artist}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-[10px] text-[#FFF6DF]/40 text-center px-1 leading-tight cursor-default">
                no cover
              </span>
            )}
          </figure>
          <p className="text-[#d8d1c1] font-sans font-bold text-base text-center leading-tight cursor-default">
            {artistStat.artist}
          </p>
        </article>
      ))}
    </section>
  );
}
