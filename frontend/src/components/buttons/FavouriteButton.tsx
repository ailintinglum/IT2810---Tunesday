import { Heart } from "lucide-react";
import MainButton from "./MainButton";

interface FavouriteButtonProps {
  isFavorited?: boolean;
}

/**
 * The FavouriteButton component renders a heart icon that reflects whether content is marked as a favourite.
 *
 * Features:
 * - Accepts an `isFavorited` boolean to toggle the icon between filled and outline states.
 * - Uses the shared `MainButton` to inherit focus handling, accessibility attributes, and hover animation.
 * - Leverages the lucide-react `Heart` glyph with dynamic fill and stroke colours to match the brand palette.
 */
export default function FavouriteButton({ isFavorited = false }: FavouriteButtonProps) {
  return (
    <MainButton
      aria-label={isFavorited ? "Remove from favourites" : "Add to favourites"}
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
  );
}
