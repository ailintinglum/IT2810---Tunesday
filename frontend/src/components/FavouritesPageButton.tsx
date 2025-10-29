import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface FavouritesPageButtonProps {
  className?: string;
  size?: number;
}

export default function FavouritesPageButton({
  className = "",
  size = 30,
}: FavouritesPageButtonProps) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate("/favourites")}
      className={`mr-5 rounded-full text-[#FFF6DF]  hover:text-[#FF7C2B] transition flex items-center justify-center cursor-pointer ${className}`}
      title="Favourites"
    >
      <Heart size={size} color="currentColor" />
    </button>
  );
}
