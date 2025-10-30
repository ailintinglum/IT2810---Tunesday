import { Plus } from "lucide-react";
import MainButton from "./MainButton";

export interface CreateButtonProps {
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * The CreateButton component presents a circular plus icon that triggers playlist creation or similar add actions.
 *
 * Features:
 * - Accepts optional `onClick`, `ariaLabel`, and `className` props so parent components can wire interactions and accessibility labels.
 * - Uses the shared `MainButton` with an extra small orange outlineFill styling to stay consistent with the design system.
 * - Renders the lucide-react `Plus` icon with a slightly bolder stroke for readability at small sizes.
 */
export default function CreateButton({
  onClick,
  ariaLabel = "Create playlist",
  className = "",
}: CreateButtonProps) {
  return (
    <MainButton
      onClick={onClick}
      aria-label={ariaLabel}
      className={`shrink-0 -mt-1 ${className}`}
      size="xs"
      tone="orange"
      variant="outlineFill"
      icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
    />
  );
}
