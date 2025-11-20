import { useCallback, useEffect, useRef, useState } from "react";
import type { SongSortMode, SongSortField } from "@/types/SongFilters";
import { ArrowUpDown } from "lucide-react";

export type SongTableColumn = "TITLE" | "ARTIST" | "ALBUM" | "GENRE";
export type SortOption = "DEFAULT" | "A_Z";

/**
 * The SongTableHeader component renders a header row of a sortable song table.
 * Each column (Title, Artist, Album, Genre) can have its sorting options toggled via a dropdown <menu className=""></menu>
 * Users can select to sort the songs based on "Default" and alphabetically. "Default" is the order they came from the database
 * based on what the search matches the best.
 * The component also manages the open/close state of the dropdown menus and handles user interactions.
 *
 * Features:
 * - Buttons have "aria" attributes for screen readers and accessibility
 * - The component is keyboard accessible, meaning the menus can be closed with the Escape key
 * - Focus-visible outlines are applied for clear keyboard navigation
 * - Uses `useCallback` for stable function references to prevent unnecessary rerenders
 * - Uses `useRef` to detect clicks outside a menu and close it 
 */

interface SongTableHeaderProps {
  activeSortMode: SongSortMode;
  activeSortField?: SongSortField | null;
  onOptionSelect: (column: SongTableColumn, option: SortOption) => void;
  className?: string;
}

type ColumnConfig = {
  label: string;
  wrapperClass: string;
  spanClass?: string;
  buttonOffset?: string;
};

//Config map that defines the styling for each column in the header.
const COLUMN_CONFIGS: Record<SongTableColumn, ColumnConfig> = {
  TITLE: { label: "Title", wrapperClass: "flex", buttonOffset: "ml-[-0.35rem]" },
  ARTIST: {
    label: "Artist",
    wrapperClass: "hidden md:flex md:justify-start",
    spanClass: "-ml-0.6",
    buttonOffset: "ml-[-0.35rem]",
  },
  ALBUM: {
    label: "Album",
    wrapperClass: "hidden md:flex",
    spanClass: "-ml-0.6",
    buttonOffset: "ml-[-0.35rem]",
  },
  GENRE: {
    label: "Genre",
    wrapperClass: "hidden md:flex",
    spanClass: "-ml-0.6",
    buttonOffset: "ml-[-0.35rem]",
  },
};

const COLUMNS: SongTableColumn[] = ["TITLE", "ARTIST", "ALBUM", "GENRE"];

export default function SongTableHeader({
  activeSortMode,
  activeSortField,
  onOptionSelect,
  className = "",
}: SongTableHeaderProps) {
  const [openColumn, setOpenColumn] = useState<SongTableColumn | null>(null);
  const refsMap = useRef<Map<SongTableColumn, HTMLLIElement | null>>(new Map());

  // Creates ref callback functions for each column element
  const setRef = useCallback(
    (column: SongTableColumn) => (el: HTMLLIElement | null) => {
      refsMap.current.set(column, el);
    },
    [],
  );

  // Closes any open dropdown menu
  const closeMenu = useCallback(() => setOpenColumn(null), []);

  // Handles click outside and keyboard events (Escape key) to close menus
  useEffect(() => {
    if (!openColumn) return;
    const host = refsMap.current.get(openColumn);
    if (!host) return;

    const handlePointer = (event: MouseEvent) => {
      if (!host.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [openColumn, closeMenu]);

  // Toggles dropdown menu for a specific column (open/close)
  const toggleMenu = (column: SongTableColumn) => {
    setOpenColumn((prev) => (prev === column ? null : column));
  };

  // Handles sort option selection and closes the menu
  const handleOptionClick = (column: SongTableColumn, option: SortOption) => {
    onOptionSelect(column, option);
    closeMenu();
  };

  // Checks if A-Z sorting is active for a column
  const isAZActive = useCallback(
    (column: SongTableColumn) => {
      if (column === "TITLE") {
        return activeSortMode === "ALPHABETICAL";
      }
      return activeSortField === column;
    },
    [activeSortMode, activeSortField],
  );

  // Checks if default sorting is active for a column
  const isDefaultActive = useCallback(
    (column: SongTableColumn) => {
      if (column === "TITLE") {
        return activeSortMode !== "ALPHABETICAL";
      }
      return activeSortField !== column;
    },
    [activeSortMode, activeSortField],
  );

  const rootClassName = [
    "mt-6 grid grid-cols-[minmax(0,1fr)_minmax(0,120px)] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)] items-end text-xl font-bold text-[#FF7C2B] tracking-wide border-b border-[#FC517C] pb-1 gap-2 md:gap-4",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <ul className={rootClassName} role="row">
      {COLUMNS.map((column) => {
        const config = COLUMN_CONFIGS[column];
        const wrapperClass = ["relative", config.wrapperClass, "items-center", "gap-1", "text-left"]
          .filter(Boolean)
          .join(" ");
        const menuIsOpen = openColumn === column;
        const isSortedColumn = activeSortField === column;

        return (
          <li key={column} className={wrapperClass} ref={setRef(column)} role="columnheader">
            <span className={config.spanClass}>{config.label}</span>
            {/*Sorting buttons in header columns*/}
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuIsOpen}
              aria-label={`Change ${config.label.toLowerCase()} sort order`}
              onClick={() => toggleMenu(column)}
              className={`relative ${config.buttonOffset ?? ""} flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7C2B] ml-2`}
            >
              <ArrowUpDown
                className={`transition-all duration-150 ease-out hover:text-[#FC517C] ${
                  isSortedColumn ? "rotate-90 text-[#FF7C2B]" : "rotate-0 text-[#FF7C2B]"
                }`}
                size={22}
                strokeWidth={2.2}
              />
            </button>
            {/*Sorting menu*/}
            {menuIsOpen && (
              <section
                role="menu"
                className="absolute z-10 left-0 top-full mt-2 min-w-[130px] rounded-xl border-2 border-[#FC517C] bg-[#1A1A1A] shadow-lg p-0"
              >
                {/*Default sorting button*/}
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={isDefaultActive(column)}
                  onClick={() => handleOptionClick(column, "DEFAULT")}
                  className={`flex w-full items-center justify-between px-4 py-2 font-sans text-[0.90rem] font-bold uppercase tracking-wide transition cursor-pointer rounded-lg ${
                    isDefaultActive(column)
                      ? "bg-[#2C1F26] text-[#FFF6DF]"
                      : "hover:bg-white/5 text-[#FFF6DF]"
                  }`}
                >
                  <span>Default</span>
                </button>
                {/*A-Z sorting button*/}
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={isAZActive(column)}
                  onClick={() => handleOptionClick(column, "A_Z")}
                  className={`flex w-full items-center justify-between font-sans px-4 py-2 text-[0.90rem] font-bold uppercase tracking-wide transition cursor-pointer rounded-lg ${
                    isAZActive(column)
                      ? "bg-[#2C1F26] text-[#FFF6DF]"
                      : "hover:bg-white/5 text-[#FFF6DF]"
                  }`}
                >
                  <span>A-Z</span>
                </button>
              </section>
            )}
          </li>
        );
      })}
    </ul>
  );
}
