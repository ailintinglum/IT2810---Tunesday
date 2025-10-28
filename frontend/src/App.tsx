import SongBrowser from "@/components/SongBrowser";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SearchField from "@/components/SearchField";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import "./App.css";
import FavouritesPageButton from "./components/FavouritesPageButton";
import FilterButton from "./components/FilterButton";
import { useState } from "react";
import type { FilterType } from "./hooks/useSongGrouping";
import StatsPageButton from "./components/StatsButton";

function App() {
  //For filterbutton
  const [filterType, setFilterType] = useState<FilterType>("genre");
  function toggleFilter() {
    setFilterType((prev) => (prev === "genre" ? "artist" : "genre"));
  }

  return (
    <div className="bg-[#121415] min-h-screen relative">
      <div className="absolute top-6 left-0 w-full text-3xl z-10">
        <h1 className="pt-3 text-[#FFF6DF] text-center font-bold leading-none">TUNESDAY</h1>
        <div className="absolute top-3 right-6 flex flex-col items-end gap-3 z-50">
          <SearchField />
          <FavouritesPageButton />
          <FilterButton
            currentFilter={filterType}
            nextFilter={filterType === "genre" ? "Artist" : "Genre"}
            onToggle={toggleFilter}
          />
          <StatsPageButton />
        </div>
      </div>

      <ResponsiveLayout className="flex flex-col bg-[#121415] pt-50">
        <main className="w-full flex justify-start">
          <SelectedSongWindow>
            {(onSelect) => <SongBrowser onSelect={onSelect} filterType={filterType} />}
          </SelectedSongWindow>

        </main>
      </ResponsiveLayout>

    </div>
  );
}

export default App;
