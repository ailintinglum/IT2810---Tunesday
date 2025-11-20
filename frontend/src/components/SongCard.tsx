import { useCallback, useMemo, type ReactNode } from "react";
import { Heart } from "lucide-react";
import MainButton from "./MainButton";

// Props type definition for the SongCard component
export type SongCardProps = {
  title: string;
  artist?: string;
  album?: string;
  duration?: number;
  coverUrl?: string;
  coverSize?: "default" | "compact";
  onClick?: () => void;
  className?: string;
  isFavorited?: boolean;
  onFavoriteClick?: () => void;
  actionSlot?: ReactNode;
  actionSlotClassName?: string;
  footerSlot?: ReactNode;
};

/**
 * formatDuration converts seconds into a human-readable string format.
 * @param seconds - The duration in seconds
 * @returns A formatted string representing the duration
 */
function formatDuration(seconds?: number | string) {
  if (seconds == null) return "-";
  const numSeconds = typeof seconds === "string" ? parseInt(seconds, 10) : seconds;
  if (isNaN(numSeconds)) return "-";

  if (numSeconds >= 60) {
    const m = Math.floor(numSeconds / 60);
    const s = Math.round(numSeconds % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  }
  return `${numSeconds.toFixed(2)} sec`;
}

/**
 * getTitleFontSize determines the appropriate font size class for the song title
 * based on its length.
 * @param title - The title of the song
 * @returns A string representing the font size class
 */
function getTitleFontSize(title: string) {
  const length = title.length;
  if (length <= 15) return "text-4xl"; // Normal size for short titles
  if (length <= 25) return "text-3xl"; // Medium size for medium titles
  if (length <= 35) return "text-2xl"; // Smaller for long titles
  return "text-xl"; // Smallest for very long titles
}

/**
 * The SongCard component displays a stylized card showing a song with more details like
 * title, artist, album, duration and cover image.
 *
 * Features:
 *  - Takes in the props containing all the information about the song and action handles.
 *  - Renders the FavouriteButton-component. Making it able to favourite songs.
 *  - Click events are handled seperatley for the card and the favourite button, so
 * when the favourite button i clicked, it does not activate the clickevent for the rest of
 * the
 *
 * Optimization and sustainability
 *  - formattedDuration and titleFontSized is memoized to avoid recalculating duration
 * and font size on every render unless the 'duration' or 'title' props changes.
 *  - handleFavouriteClick is memoized to prevent creating a new function on every
 * render, which improves performance when this component is used.
 *
 * Accessibility
 *  - The card has role="button" to indicate it's clickable.
 *  - The favourite button has its own click handler to ensure proper interaction.
 *
 * @param title - The title of the song
 * @param artist - The artist of the song
 * @param album - The album the song belongs to
 * @param duration - The duration of the song in seconds
 * @param coverUrl - URL of the cover image for the song
 * @param onClick - Callback function when the card is clicked
 * @param className - Optional additional CSS classes for styling
 * @param isFavorited - Whether the song is marked as favorite
 * @param onFavoriteClick - Callback function when the favorite button is clicked
 * @returns A stylized card component displaying song details and a favorite button
 */
export default function SongCard({
  title,
  artist,
  album,
  duration,
  coverUrl,
  coverSize = "default",
  onClick,
  className = "",
  isFavorited = false,
  onFavoriteClick,
  actionSlot,
  actionSlotClassName,
  footerSlot,
}: SongCardProps) {
  // Memoize formatted duration to avoid unnecessary recalculations
  const formattedDuration = useMemo(() => formatDuration(duration), [duration]);

  // Memoize title font size based on title length
  const titleFontSize = useMemo(() => getTitleFontSize(title), [title]);

  /**
   * handleFavoriteClick
   * Stop event propagation so clicking the favorite icon does not trigger the card's
   * onClick (which might open a modal or navigate)
   */
  const handleFavoriteClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onFavoriteClick?.();
    },
    [onFavoriteClick],
  );
  const favouriteAriaLabel = isFavorited ? "Remove from favourites" : "Add to favourites";

  const handleCardKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (!onClick) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick();
      }
    },
    [onClick],
  );

  // Render the SongCard component
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleCardKeyDown}
      className={[
        // base layout and visual styling
        "relative w-full max-w-3xl rounded-3xl bg-[#06181E] text-[#FFF6DF]",
        "shadow-xl ring-1 ring-black/10 transition focus-visible:outline-none focus-visible:ring-[#FF7C2B] focus-visible:ring-4",
        "px-10 py-8 text-left",
        className,
      ].join(" ")}
    >
      <MainButton
        aria-label={favouriteAriaLabel}
        aria-pressed={isFavorited}
        onClick={handleFavoriteClick}
        className="absolute top-4 right-4 z-20 transition-transform duration-200 hover:scale-110 cursor-pointer"
        size="sm"
        sizeClassName="h-auto w-auto"
        iconSizeOverride={28}
        variant="plain"
        tone="pink"
        title="Add to favourites"
        icon={(iconSize) => (
          <Heart
            size={iconSize}
            strokeWidth={1.5}
            fill={isFavorited ? "#FC517C" : "none"}
            color="#FC517C"
          />
        )}
      />

      {/* Cover area: preserve aspect ratio and hide broken images gracefully */}
      <figure
        className={[
          "relative rounded-xl overflow-hidden bg-neutral-800/70 aspect-square mb-6 cursor-default",
          coverSize === "compact" ? "max-w-68 mx-auto w-full" : "",
        ].join(" ")}
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`${title} cover`}
            className="h-full w-full object-cover"
            aria-label="Song cover image"
            onError={(e) => {
              // hide the image element if it fails to load to avoid broken image icon
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : null}
      </figure>

      {/* Title and artist centered for strong visual focus */}
      <header className="text-center">
        <h2
          className={`${titleFontSize} cursor-default font-sans uppercase font-extrabold text-[#FFF6DF] tracking-wide min-h-[3rem] flex items-center justify-center`}
        >
          {title}
        </h2>
        {artist ? (
          <p className="cursor-default font-sans text-xl text-[#FFF6DF]/80 mt-1">{artist}</p>
        ) : null}
      </header>

      <div className="relative mt-6 mb-4 h-0.5 bg-[#FC517C] rounded-full">
        {actionSlot ? (
          <div
            className={
              actionSlotClassName ??
              "absolute left-1/2 top-1/2 -translate-y-1/2 flex items-center justify-center"
            }
          >
            {actionSlot}
          </div>
        ) : null}
      </div>

      <section className="text-lg" aria-label="Song metadata">
        <dl className="cursor-default grid grid-cols-2 gap-6 text-lg">
          <div>
            <dt className="font-sans font-bold text-[#FFF6DF]/70">Album:</dt>
            <dd className="font-sans font-bold text-[#FFF6DF]">{album || "Unknown"}</dd>
          </div>
          <div className="text-right">
            <dt className="font-sans font-bold text-[#FFF6DF]/70">Time:</dt>
            <dd className="font-sans font-bold text-[#FFF6DF]">{formattedDuration}</dd>
          </div>
        </dl>
      </section>

      {footerSlot ? <div className="mt-4 flex justify-center">{footerSlot}</div> : null}
    </article>
  );
}
