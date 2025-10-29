import "./App.css";
import { useState } from "react";
import type { FilterType } from "./hooks/useSongGrouping";
import SongBrowser from "@/components/SongBrowser";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SearchField from "@/components/SearchField";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import FavouritesPageButton from "./components/FavouritesPageButton";
import FilterButton from "./components/FilterButton";
import StatsPageButton from "./components/StatsButton";

function App() {
  //For filterbutton
  const [filterType, setFilterType] = useState<FilterType>("genre");
  function toggleFilter() {
    setFilterType((prev) => (prev === "genre" ? "artist" : "genre"));
  }

  return (
    <div className="bg-[#121415] min-h-screen relative">
      {/* Header */}
      <div className="relative w-full z-10 text-center text-[17px] md:text-3xl lg:text-3xl xl:text-3xl pt-0 md:pt-4">
        {/* Tittel */}
        <h1 className="text-[#FFF6DF] text-center font-bold leading-none">
          TUNESDAY
        </h1>

        {/* Buttons */}
        <div className="flex flex-col items-center gap-2 w-full mx-auto md:w-auto md:mt-2 md:absolute md:top-6 md:right-8 md:items-end self-center">
          {/* Search */}
          <div className="hidden md:block">
            <SearchField />
          </div>

          {/* Favorites */}
          <div className="hidden md:block">
            <FavouritesPageButton />
          </div>

          {/* Stats */}
          <div className="hidden md:block">
            <StatsPageButton />
          </div>

          {/* Filter */}
          <FilterButton
            currentFilter={filterType}
            nextFilter={filterType === "genre" ? "Artist" : "Genre"}
            onToggle={toggleFilter}
          />
        </div>
      </div>

      {/* Content */}
      <ResponsiveLayout className="flex flex-col bg-[#121415] pt-0 md:pt-20">
        <main className="w-full flex justify-start">
          <SelectedSongWindow>
            {(onSelect) => (
              <SongBrowser onSelect={onSelect} filterType={filterType} />
            )}
          </SelectedSongWindow>
        </main>
      </ResponsiveLayout>
    </div>
  );
}

export default App;