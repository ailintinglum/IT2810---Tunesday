import { Heart } from "lucide-react";

interface FavouriteButtonProps {
  isFavorited?: boolean;
}

export default function FavouriteButton({ isFavorited = false }: FavouriteButtonProps) {
  return (
    <button
      type="button"
      className="transition-transform duration-200 hover:scale-110 cursor-pointer"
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
