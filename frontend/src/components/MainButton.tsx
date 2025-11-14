import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * MainButton is a reusable circular button component with customizable size, variant, and tone.
 * It is used throughout the application whenever a button is needed with an icon.
 * The button supports different visual styles and sizes to fit various use cases.
 */

// Define types for size, variant, and tone of the MainButton
type MainButtonSize = "xs" | "sm" | "md" | "lg";
type MainButtonVariant = "outline" | "solid" | "outlineFill" | "plain";
type MainButtonTone = "pink" | "orange" | "cream";

// Define the type for the icon render function
type IconRenderer = (iconSize: number) => ReactNode;

/**
 * Props for the MainButton component
 * size: Size of the button (default: "sm")
 * variant: Visual variant of the button (default: "outline")
 * tone: Color tone of the button (default: "pink")
 * icon: Function that renders the icon, receiving the calculated icon size
 * sizeClassName: Optional custom size class for the button
 * iconSizeOverride: Optional override for the icon size
 */
export interface MainButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  size?: MainButtonSize;
  variant?: MainButtonVariant;
  tone?: MainButtonTone;
  icon: IconRenderer;
  sizeClassName?: string;
  iconSizeOverride?: number;
}

/**
 * Mapping of size prop to corresponding button and icon sizes
 * Used to ensure consistent sizing across different button sizes
 */
const sizeStyles: Record<MainButtonSize, { button: string; icon: number }> = {
  xs: { button: "h-7 w-7", icon: 18 },
  sm: { button: "h-10 w-10", icon: 20 },
  md: { button: "h-14 w-14", icon: 24 },
  lg: { button: "h-16 w-16", icon: 28 },
};

/**
 * Mapping of tone and variant combinations to corresponding CSS classes
 * This allows for easy theming of the MainButton component based on its tone and variant props
 * Each combination defines border, background, text colors, and hover states
 * The classes are designed to ensure good contrast and visual feedback on interaction
 */
const toneVariantClasses: Record<MainButtonTone, Partial<Record<MainButtonVariant, string>>> = {
  pink: {
    outline: "border-2 border-[#FC517C] text-[#FC517C] hover:bg-[#FC517C]/10 cursor-pointer",
    solid: "bg-[#FC517C] text-[#121415] hover:bg-[#FF7C2B] cursor-pointer",
    outlineFill:
      "border border-[#FC517C] text-[#FC517C] hover:bg-[#FC517C] hover:text-[#121415] cursor-pointer",
    plain: "text-[#FC517C] hover:text-[#FF7C2B] cursor-pointer",
  },
  orange: {
    outline: "border-2 border-[#FF7C2B] text-[#FF7C2B] hover:bg-[#FF7C2B]/10 cursor-pointer",
    solid: "bg-[#FF7C2B] text-[#121415] hover:bg-[#FC517C] cursor-pointer",
    outlineFill:
      "border border-[#FF7C2B] text-[#FF7C2B] hover:bg-[#FF7C2B] hover:text-[#121415] cursor-pointer font-bold",
    plain: "text-[#FF7C2B] hover:text-[#FC517C] cursor-pointer",
  },
  cream: {
    outline: "border-2 border-[#FFF6DF] text-[#FFF6DF] hover:bg-[#FFF6DF]/10 cursor-pointer",
    solid: "bg-[#FFF6DF] text-[#121415] hover:bg-[#FF7C2B] cursor-pointer",
    outlineFill:
      "border border-[#FFF6DF] text-[#FFF6DF] hover:bg-[#FFF6DF] hover:text-[#121415] cursor-pointer",
    plain: "text-[#FFF6DF] hover:text-[#FF7C2B] cursor-pointer",
  },
};

/**
 * The MainButton component is the shared circular button primitive used across the interface.
 *
 * Features:
 * - Accepts `size`, `variant`, and `tone` props so product buttons can share layout while expressing different hierarchies.
 * - Requires an `icon` render function that receives the calculated icon size, keeping glyphs crisp at every dimension.
 * - Forwards standard button attributes and class overrides, making it easy to compose accessible, styled controls.
 */
export function MainButton({
  icon,
  size = "sm",
  variant = "outline",
  tone = "pink",
  className = "",
  disabled = false,
  type = "button",
  sizeClassName,
  iconSizeOverride,
  onKeyDown,
  ...buttonProps
}: MainButtonProps) {
  const { button: mappedSizeClass, icon: mappedIconSize } = sizeStyles[size] ?? sizeStyles.sm;
  const sizeClass = sizeClassName ?? mappedSizeClass;
  const iconSize = iconSizeOverride ?? mappedIconSize;
  const variantClass = toneVariantClasses[tone]?.[variant] ?? toneVariantClasses.pink.outline ?? "";

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (onKeyDown) {
      onKeyDown(event);
      if (event.isDefaultPrevented()) return;
    }
    if (event.key === "Enter" && !disabled) {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        "inline-grid place-items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7C2B]",
        sizeClass,
        variantClass,
        disabled ? "opacity-60 cursor-not-allowed" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onKeyDown={handleKeyDown}
      {...buttonProps}
    >
      {icon(iconSize)}
    </button>
  );
}

export default MainButton;
