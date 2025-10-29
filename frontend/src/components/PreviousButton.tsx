import { SkipBack } from "lucide-react";

type Props = {
  onClick: () => void;
  size?: "sm";
  variant?: "outline" | "solid";
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
};

export default function PreviousButton({
  onClick,
  size = "sm",
  variant = "outline",
  ariaLabel = "Previous song",
  className = "",
  disabled = false,
}: Props) {
  const sizeCls = { sm: "h-10 w-10" }[size];
  const iconSize = { sm: 20 }[size];

  const variantCls =
    variant === "solid"
      ? "bg-[#FC517C] text-[#121415] hover:bg-[#FF7C2B]"
      : "border-2 border-[#FC517C] text-[#FC517C] hover:bg-[#FC517C]/10 cursor-pointer";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      className={[
        "grid place-items-center rounded-full transition",
        sizeCls,
        variantCls,
        disabled ? "opacity-60 cursor-not-allowed" : "",
        className,
      ].join(" ")}
    >
      <SkipBack size={iconSize} />
    </button>
  );
}
