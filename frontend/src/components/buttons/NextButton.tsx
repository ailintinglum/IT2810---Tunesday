import { SkipForward } from "lucide-react";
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
 * The NextButton component exposes a skip-forward control for media transport UI.
 *
 * Features:
 * - Accepts handler, sizing, variant, and accessibility props so it can integrate with diverse player layouts.
 * - Wraps the lucide-react `SkipForward` icon inside `MainButton`, inheriting hover and focus affordances.
 * - Supports a disabled state to prevent interaction when track navigation is unavailable.
 */
export default function NextButton({
  onClick,
  size = "sm",
  variant = "outline",
  ariaLabel = "Next song",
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
      icon={(iconSize) => <SkipForward size={iconSize} />}
    />
  );
}
