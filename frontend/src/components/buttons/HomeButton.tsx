import { Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MainButton from "./MainButton";

/**
 * The HomeButton component displays a circular home icon that routes users back to the landing page.
 *
 * Features:
 * - Wraps the icon with `MainButton` styling while adding custom hover, focus, and responsive visibility rules.
 * - Uses React Router's `useNavigate` hook to push the root route when clicked.
 * - Leverages the lucide-react `Home` glyph sized via the shared button logic for design consistency.
 */
export function HomeButton() {
  const navigate = useNavigate();

  const handleHomeClick = () => {
    navigate("/"); // Navigates to the homepage
  };

  return (
    <MainButton
      onClick={handleHomeClick}
      aria-label="Gå tilbake til hjemmesiden"
      title="Tilbake til hjem"
      size="lg"
      sizeClassName="size-15"
      iconSizeOverride={30}
      variant="plain"
      tone="orange"
      className={[
        "hidden md:flex items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
        "border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B]",
        "hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200",
        "focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer",
      ].join(" ")}
      icon={(iconSize) => <Home size={iconSize} />}
    />
  );
}
