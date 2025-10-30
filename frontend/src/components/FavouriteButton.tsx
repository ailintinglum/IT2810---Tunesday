import { Heart } from "lucide-react";

interface FavouriteButtonProps {
  isFavorited?: boolean;
}

//This component renders a button with a heart icon that indicates whether a song object is favourited or not.
////If the isFavorited prop is true, the heart icon is filled with color, otherwise it is outlined.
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
