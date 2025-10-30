import { Heart } from "lucide-react";

interface FavouriteButtonProps {
  isFavorited?: boolean;
}

/**
 * The FavouriteButton Component renders a clickable heart icon that indicates visually if an item
 * (for exsample a song) is marked as favourited by user. It uses the Heart icon from the
 * Lucid-react library.
 * 
 * Features:
 * - Has the props isFavourited (boolean) to determine if the heart icon should be filled (true)
 * or just outlined (false).
 * adjustable size and stroke for flexibility
 * 
 */
export default function FavouriteButton({ isFavorited = false }: FavouriteButtonProps) {
  return (
    <button
      type="button"
      className="transition-transform duration-200 hover:scale-110"
    >
      <Heart
        size={28}
        strokeWidth={1.5}
        fill={isFavorited ? "#FC517C" : "none"}
        color={isFavorited ? "#FC517C" : "#FC517C"}
      />
    </button>
  );
}
