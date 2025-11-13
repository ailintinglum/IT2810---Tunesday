interface ArtistStat {
  artist: string;
  cover?: string | null;
}

interface TopArtistsListProps {
  artists: ArtistStat[];
}

/**
 * The TopArtist component renders a list of the top listened to artists in a compact, visually organized layout.
 * Each of the artists is displayed with their cover image and name.
 * If a cover image is missing, a placeholder text is shown.
 *
 * Features:
 * - Each image has a alt text using the artists name for screen readers for accessibility.
 *
 * @param artists - Array of artist statistics to display
 * @returns A grid layout of top artists with their cover images and names
 */
export function TopArtistsList({ artists }: TopArtistsListProps) {
  return (
    <div className="flex flex-row flex-wrap gap-14 ml-3">
      {/*Maps each artist to show cover img and name*/}
      {artists.map((artistStat, idx) => (
        <div key={idx} className="flex flex-col items-center w-[90px] ">
          <div className="h-30 w-30 rounded-md overflow-hidden bg-neutral-700 shadow-lg mb-3 flex items-center justify-center cursor-default">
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
          </div>
          <div className="text-[#d8d1c1] font-sans font-bold text-base text-center leading-tight cursor-default">
            {artistStat.artist}
          </div>
        </div>
      ))}
    </div>
  );
}
