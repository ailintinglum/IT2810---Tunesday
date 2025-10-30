import { useCallback, useMemo } from "react";
import { Heart } from "lucide-react";
import MainButton from "./MainButton";

type SongCardProps = {
  title: string;
  artist?: string;
  album?: string;
  duration?: number;
  coverUrl?: string;
  onClick?: () => void;
  className?: string;
  isFavorited?: boolean;
  onFavoriteClick?: () => void;
};

/**
 * The SongCard component displays a stylized card showing a song with more details like
 * title, artist, album, duration and cover image.
 * 
 * Features:
 *  - Takes in the props containing all the information about the song and action handles.
 *  - Renders a heart-styled MainButton so songs can be marked as favourites.
 *  - Click events are handled seperatley for the card and the favourite button, so
 * when the favourite button i clicked, it does not activate the clickevent for the rest of
 * the
 * 
 * Optimization and sustainability
 *  - formattedDuration and titleFontSized is memoized to avoid recalculating duration
 * and font size on every render unless the 'duration' or 'title' props changes.
 *  - handleFavouriteClick is memoized to prevent creating a new function on every
 * render, which improves performance when this component is used.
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

function getTitleFontSize(title: string) {
  const length = title.length;
  if (length <= 15) return "text-4xl"; // Normal size for short titles
  if (length <= 25) return "text-3xl"; // Medium size for medium titles
  if (length <= 35) return "text-2xl"; // Smaller for long titles
  return "text-xl"; // Smallest for very long titles
}

export default function SongCard({
  title,
  artist,
  album,
  duration,
  coverUrl,
  onClick,
  className = "",
  isFavorited = false,
  onFavoriteClick,
}: SongCardProps) {

  const formattedDuration = useMemo(() => formatDuration(duration), [duration]);

  const titleFontSize = useMemo(() => getTitleFontSize(title), [title]);

  const handleFavoriteClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onFavoriteClick?.();
    },
    [onFavoriteClick]
  );
  const favouriteAriaLabel = isFavorited ? "Remove from favourites" : "Add to favourites";

  return (
    <div
      role="button"
      onClick={onClick}
      className={[
        "relative w-full max-w-3xl rounded-3xl bg-[#06181E] text-[#FFF6DF]",
        "shadow-xl ring-1 ring-black/10 transition",
        "p-10 text-left",
        className,
      ].join(" ")}
    >
      {/* Favourite button */}
      <div className="absolute top-4 right-4 z-20" onClick={handleFavoriteClick}>
        <MainButton
          aria-label={favouriteAriaLabel}
          aria-pressed={isFavorited}
          className="transition-transform duration-200 hover:scale-110"
          size="sm"
          sizeClassName="h-auto w-auto"
          iconSizeOverride={28}
          variant="plain"
          tone="pink"
          icon={(iconSize) => (
            <Heart
              size={iconSize}
              strokeWidth={1.5}
              fill={isFavorited ? "#FC517C" : "none"}
              color="#FC517C"
            />
          )}
        />
      </div>

      <div className="relative rounded-xl overflow-hidden bg-neutral-800/70 aspect-square mb-6">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`${title} cover`}
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : null}
      </div>

      <div className="text-center">
        <h2
          className={`${titleFontSize} font-extrabold text-[#FFF6DF] tracking-wide min-h-[3rem] flex items-center justify-center`}
        >
          {title}
        </h2>
        {artist ? <p className="text-lg text-[#FFF6DF]/80 mt-1">{artist}</p> : null}
      </div>

      <div className="h-0.5 my-4 bg-[#FC517C] rounded-full" />

      <div className="text-lg">
        {/* Album on the left, Duration on the right - same vertical level */}
        <div className="grid grid-cols-2 gap-6 text-lg">
          <div>
            <div className="text-[#FFF6DF]/70">Album:</div>
            <div className="text-[#FFF6DF]">{album}</div>
          </div>
          <div className="text-right">
            <div className="text-[#FFF6DF]/70">Time:</div>
            <div className="text-[#FFF6DF]">{formattedDuration}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
