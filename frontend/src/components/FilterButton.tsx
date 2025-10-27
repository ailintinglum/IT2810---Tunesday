import { Filter } from "lucide-react";

type Props = {
  onToggle?: () => void;
  nextFilter?: string;
  currentFilter?: string;
  className?: string;
};

export default function FilterButton({
  onToggle,
  nextFilter,
  currentFilter,
  className = "",
}: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextFilter} view (current: ${currentFilter})`}
      className={[
        "flex flex-col items-center group text-[#FFF6DF]",
        "-mt-5 -mr-5",
        className,
      ].join(" ")}
    >
      <span className="grid place-items-center h-14 w-14 text-[#FFF6DF] group-hover:text-[#FF7C2B] mb-0 mt-5">
        <Filter size={28} />
      </span>
      <span className="text-xs  tracking-wide text-[#FFF6DF] group-hover:text-[#FF7C2B] -mt-2 mb-5">
        View by {nextFilter || "Filter"}
      </span>
    </button>
  );
}
