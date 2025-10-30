import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MainButton from "./MainButton";

interface FavouritesPageButtonProps {
  className?: string;
  size?: number;
}

/**
 * The FavouritesPageButton component provides a quick link to the favourites page using a heart icon button.
 *
 * Features:
 * - Accepts optional `className` and `size` overrides so the icon can scale within different layouts.
 * - Relies on React Router's `useNavigate` to push the `/favourites` route when clicked.
 * - Renders a `MainButton` in a neutral cream tone so the heart icon inherits surrounding text colour.
 */
export default function FavouritesPageButton({
  className = "",
  size = 30,
}: FavouritesPageButtonProps) {
  const navigate = useNavigate();

  return (
    <MainButton
      onClick={() => navigate("/favourites")}
      aria-label="Favourites"
      title="Favourites"
      className={`mr-5 ${className}`}
      size="md"
      sizeClassName="h-auto w-auto"
      iconSizeOverride={size}
      variant="plain"
      tone="cream"
      icon={(iconSize) => (
        <Heart size={iconSize} color="currentColor" className="transition-colors" />
      )}
    />
  );
}
