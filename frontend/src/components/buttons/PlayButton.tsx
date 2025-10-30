import { Play, Pause } from "lucide-react";
import MainButton from "./MainButton";

type Props = {
  playing?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  variant?: "outline" | "solid";
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * The PlayButton component toggles between play and pause icons to control media playback.
 *
 * Features:
 * - Accepts a `playing` flag to swap the lucide-react `Play` and `Pause` glyphs while updating accessible labels.
 * - Forwards optional handlers, sizing, variant, and disabled state props to the shared `MainButton`.
 * - Adds a small visual offset to the play icon to center its triangle shape inside the circular button.
 */
export default function PlayButton({
  playing = false,
  onClick,
  size = "lg",
  variant = "outline",
  ariaLabel = playing ? "Pause" : "Play",
  className = "",
  disabled,
}: Props) {
  return (
    <MainButton
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      size={size}
      variant={variant}
      className={className}
      icon={(iconSize) =>
        playing ? (
          <Pause size={iconSize} />
        ) : (
          <Play size={iconSize} className="translate-x-0.5" />
        )
      }
    />
  );
}
