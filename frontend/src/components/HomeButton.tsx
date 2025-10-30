import { Home } from "lucide-react"
import { useNavigate } from "react-router-dom"

/**
 * The HomeButton component renders a stylized button featuring a Home Icon. This icon
 * is imported from the lucide-react library. When clicked it navigates the user back
 * to the homepage of the application (App.tsx through "/") using React Router's useNavigate hook.
 * 
 * Features:
 * Only visible on medium and larger screens due to responsive "hidden md:flex" styling.
 * (Small screens wont show the button to save space, and instead has a navbar)
 * Includes interactive hover features.
 * Accessibility:
 *  - Focus ring for accessibility when tabbing with keyboard.
 *  - Descriptive title and aria-label for screen readers.
 * 
 */
export function HomeButton() {
  const navigate = useNavigate();

  const handleHomeClick = () => {
    navigate('/'); // Navigates to the homepage
  };

  return (
    <button
      type="button"
      className="
        hidden md:flex items-center justify-center
        size-15 rounded-full
        bg-[#1a1b1e] hover:bg-[#2a2b2e] 
        border border-[#121415] hover:border-[#FC517C]
        text-[#FF7C2B] hover:text-[#FF7C2B]
        hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 cursor-pointer
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-[#FC517C]/20
      "
      onClick={handleHomeClick}
      title="Tilbake til hjem"
      aria-label="Gå tilbake til hjemmesiden"
    >
      <Home size={30} /> {/* Home icon from lucide-react */}
    </button>
  )
}
