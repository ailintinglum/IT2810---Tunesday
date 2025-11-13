import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";

interface SearchFieldProps {
  onOpenChange?: (isOpen: boolean) => void;
}

/**
 * The SearcField component provides an interactive search input for users to search for songs.
 * It appears as a search icon, and when clicked it expands into a search field.
 *
 * Features:
 *  - Uses the onOpenChange prop (optional, function) that is a callback function triggered when
 * the searchfield opens and closes. It recieves a boolean indicating the open state.
 *  - Toggleable search field: click the search icon to open, X icon to close
 *  - Handles keyboard actions:
 *    - Enter: triggers search
 *    - Escape: closes the search field
 *  - Closes automatically when clicking outside the compoent.
 *  - Uses "useNavigate" from react-router to navigate
 *  - Responsive design:
 *    - The searchbar becomes fullscreen on mobiles.
 *
 * Accessibility:
 *  - Uses aria-lable and title attributes on buttons
 *
 */
export default function SearchField({ onOpenChange }: SearchFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const searchRef = useRef<HTMLElement | null>(null);

  const handleOpen = () => {
    setIsOpen(true);
    onOpenChange?.(true);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      // Navigate to search results page with query parameter
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      handleClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    } else if (e.key === "Escape") {
      handleClose();
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery("");
    onOpenChange?.(false);
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <section className="flex items-center mr-4" ref={searchRef} aria-label="Song search controls">
      {/*If the searchfield is closed, it looks like this. 
			It imports the Search icon from the Lucide-React library.*/}
      {isOpen === false && (
        <button
          onClick={handleOpen}
          className="mr-1 -mt-13 text-[#FFF6DF] hover:text-[#FF7C2B] md:p-2 cursor-pointer"
          aria-label="Open search"
          title="Open search"
        >
          <Search size={29} className="md:w-7 md:h-7" />
        </button>
      )}

      {/*if searchfield is open, it looks like this. 
			It imports the Search and X icons from the lucide-react Library*/}
      {isOpen === true && (
        <>
          {/* Mobile fullscreen searchbar */}
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className={`fixed top-0 left-0 w-full z-50 bg-[#121415] flex items-center gap-2 px-4 py-3 transition-all duration-200 ${
              isOpen ? "translate-y-0" : "-translate-y-full"
            } md:hidden`}
          >
            <label htmlFor="mobile-song-search" className="sr-only">
              Search for songs
            </label>
            <input
              id="mobile-song-search"
              type="text"
              placeholder="Search for songs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              className="flex-1 bg-[#FFF6DF] text-black px-4 py-3 rounded-full text-base"
              aria-label="Song search field"
              title="Search for songs"
            />
            <button
              type="button"
              onClick={handleClose}
              className="text-[#FFF6DF] hover:text-[#FF7C2B] p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7C2B] rounded-full"
              title="Close search bar"
              aria-label="Close search bar"
            >
              <X size={26} />
            </button>
          </form>

          {/* Desktop inline input*/}
          <form
            role="search"
            className="hidden md:flex items-center space-x-2 -mt-10"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <label htmlFor="desktop-song-search" className="relative block">
              <span className="sr-only">Search for songs</span>
              <input
                id="desktop-song-search"
                type="text"
                placeholder="Search for songs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
                className="w-80 bg-[#FFF6DF] text-black px-3 py-2 rounded-full text-sm pr-10"
                aria-label="Song search field"
                title="Search for songs"
              />
              <button
                type="button"
                onClick={handleClose}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#121415] hover:text-[#FF7C2B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7C2B] rounded-full"
                title="Close search bar"
                aria-label="Close search bar"
              >
                <X size={20} />
              </button>
            </label>
            <button
              type="submit"
              disabled={!searchQuery.trim()}
              className="ml-2 text-[#FFF6DF] hover:text-[#FF7C2B] cursor-pointer disabled:text-gray-500 disabled:cursor-not-allowed -mt-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7C2B] rounded-full p-2"
              title="Run search"
              aria-label="Run search"
            >
              <Search size={22} aria-hidden="true" />
            </button>
          </form>
        </>
      )}
    </section>
  );
}
