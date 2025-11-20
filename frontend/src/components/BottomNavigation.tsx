import { Home, ListMusic, Heart, BarChart, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Bottom navigation bar component for mobile devices and all screens smaller than a computer, 
 * instead of using the sidebar component.
 * Contains buttons for Home, Playlists, Search, Favourites, and Statistics
 * Each button navigates to the respective page when clicked
 *
 * Accessibility:
 * - Aria-labels and titles for screen readers
 * @return a responsive bottom navigation bar visible on small screens only
 */
export default function BottomNavigation() {
  const location = useLocation();
  const navigate = useNavigate();

  //Navigation and buttons
  const navItems = [
    {
      label: "Home",
      icon: <Home size={25} />,
      path: "/",
    },
    {
      label: "Playlists",
      icon: <ListMusic size={25} />,
      path: "/playlists",
    },
    {
      label: "Search",
      icon: <Search size={25} />,
      path: "/search",
    },
    {
      label: "Favourites",
      icon: <Heart size={25} />,
      path: "/favourites",
    },
    {
      label: "Statistics",
      icon: <BarChart size={25} />,
      path: "/statistics",
    },
  ];

  return (
    // Render the bottom navigation bar
    <nav className="fixed bottom-0 left-0 w-full bg-[#121415] border-t border-[#FC517C] py-2 z-50 lg:hidden">
      <ul className="flex justify-around items-center">
        {navItems.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              aria-label={item.label}
              title={item.label}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center text-xs transition-colors ${
                location.pathname === item.path
                  ? "text-[#FF7C2B]"
                  : "text-[#FFF6DF] hover:text-[#FF7C2B]"
              }`}
            >
              {item.icon}
              <span className="mt-1">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
