import { Shuffle } from "lucide-react";
import MainButton from "./MainButton";

type Props = {
  active?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * The ShuffleButton component toggles shuffle mode with a dynamic colour cue.
 *
 * Features:
 * - Receives an `active` flag to set the button tone and pressed state for assistive technology.
 * - Forwards optional handlers, sizing, and disabled props to the shared `MainButton`.
 * - Displays the lucide-react `Shuffle` icon and augments hover styles to emphasise the active state.
 */
export default function ShuffleButton({
  active = false,
  onClick,
  size = "lg",
  ariaLabel = "Shuffle",
  className = "",
  disabled,
}: Props) {
  const tone = active ? "orange" : "pink";

  return (
    <MainButton
      aria-label={ariaLabel}
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      size={size}
      variant="plain"
      tone={tone}
      className={[
        "inline-grid items-center justify-center transition-colors",
        active ? "hover:text-[#FF7C2B]" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      icon={(iconSize) => <Shuffle size={iconSize} />}
    />
  );
}
