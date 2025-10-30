import { useNavigate } from "react-router-dom";
import MainButton from "./MainButton";

/**
 * The StatsPageButton component provides quick access to the listening statistics view.
 *
 * Features:
 * - Pushes the `/stats` route via React Router when clicked.
 * - Leverages the shared `MainButton` to maintain consistent interaction behaviour and theming.
 * - Renders a minimal bar-chart motif using simple divs so the icon matches the bespoke stats branding.
 */
export default function StatsPageButton() {
  const navigate = useNavigate();

  return (
    <MainButton
      onClick={() => navigate("/stats")}
      aria-label="View stats"
      className="text-[#FFF6DF] mr-2"
      size="md"
      tone="cream"
      variant="plain"
      icon={() => (
        <div className="flex items-end justify-center gap-[4px] transition-colors duration-150">
          <span className="block bg-current rounded-[2px]" style={{ width: "6px", height: "20px" }} />
          <span className="block bg-current rounded-[2px]" style={{ width: "6px", height: "34px" }} />
          <span className="block bg-current rounded-[2px]" style={{ width: "6px", height: "22px" }} />
        </div>
      )}
    />
  );
}
