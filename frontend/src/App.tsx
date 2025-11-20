import "./App.css";

import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import SongBrowser from "@/components/SongBrowser";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SearchField from "@/components/SearchField";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import MainButton from "@/components/MainButton";

//The App file is the main entry point for the application UI
function App() {

  const navigate = useNavigate();
  const goToFavourites = () => navigate("/favourites");
  const goToStats = () => navigate("/statistics");

  return (
    <section className="bg-[#121415] min-h-screen relative" aria-label="Tunesday home">
      {/* Header */}
      <header className="relative w-full z-10 text-center text-[17px] md:text-3xl lg:text-3xl pt-0 md:pt-4">
        {/* Tittel */}
        <h1 className="text-[#FFF6DF] text-center font-bold leading-none tracking-normal">
          TUNESDAY
        </h1>

        {/* Buttons */}
        <nav
          className="flex flex-col items-center gap-2 w-full mx-auto md:w-auto md:mt-2 md:absolute md:top-6 md:right-8 md:items-end self-center"
          aria-label="Primary actions"
        >
          {/* Search */}
          <div className="mt-10 hidden lg:block">
            <SearchField />
          </div>

          {/* Favorites */}
          <div className="hidden lg:block mr-1.25">
            <MainButton
              onClick={goToFavourites}
              aria-label="Favourites"
              title="Favourites"
              className="mr-5"
              size="md"
              sizeClassName="h-auto w-auto"
              iconSizeOverride={30}
              variant="plain"
              tone="cream"
              icon={(iconSize) => (
                <Heart size={iconSize} color="currentColor" className="transition-colors" />
              )}
            />
          </div>

          {/* Stats */}
          <div className="hidden lg:block mr-1 -mt-1">
            <MainButton
              onClick={goToStats}
              aria-label="View stats"
              className="text-[#FFF6DF] mr-2"
              size="md"
              tone="cream"
              variant="plain"
              icon={() => (
                <div className="flex items-end justify-center gap-[4px] transition-colors duration-150">
                  <span
                    className="block bg-current rounded-[2px]"
                    style={{ width: "6px", height: "20px" }}
                  />
                  <span
                    className="block bg-current rounded-[2px]"
                    style={{ width: "6px", height: "34px" }}
                  />
                  <span
                    className="block bg-current rounded-[2px]"
                    style={{ width: "6px", height: "22px" }}
                  />
                </div>
              )}
            />
          </div>
        </nav>
      </header>

      {/* Content */}
      <ResponsiveLayout className="flex flex-col bg-[#121415] pt-0 md:pt-20 pb-10">
        <main className="w-full flex justify-start">
          <SelectedSongWindow>
            {(onSelect) => <SongBrowser onSelect={onSelect} />}
          </SelectedSongWindow>
        </main>
      </ResponsiveLayout>
    </section>
  );
}

export default App;
