import { SkipBack } from "lucide-react";
import MainButton from "./MainButton";

type Props = {
  onClick: () => void;
  size?: "sm";
  variant?: "outline" | "solid";
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * The PreviousButton component offers a skip-back control for navigating media playlists.
 *
 * Features:
 * - Accepts callbacks, styling overrides, and accessibility labels for flexible integration in transport bars.
 * - Renders the lucide-react `SkipBack` icon within the shared `MainButton` wrapper to keep interactions consistent.
 * - Supports a disabled state so hosts can block rewinding when at the start of a queue.
 */
export default function PreviousButton({
  onClick,
  size = "sm",
  variant = "outline",
  ariaLabel = "Previous song",
  className = "",
  disabled = false,
}: Props) {
  return (
    <MainButton
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      size={size}
      variant={variant}
      className={className}
      icon={(iconSize) => <SkipBack size={iconSize} />}
    />
  );
}
