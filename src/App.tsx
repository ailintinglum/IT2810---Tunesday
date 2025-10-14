import SongBrowser from "@/components/SongBrowser";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SearchField from "@/components/SearchField";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import "./App.css";

function App() {
  return (
    <div className="bg-[#121415]">
      <div className="absolute top-0 left-0 w-full text-2xl z-10">
        <h1 className="pt-3 text-[#FFF6DF] text-center font-bold leading-none">
          TUNESDAY
        </h1>
        <div className="absolute top-4 right-11">
          <SearchField />
        </div>
      </div>

      <ResponsiveLayout className="flex flex-col bg-[#121415] pt-16">
        <main className="w-full flex justify-start">
          <SelectedSongWindow>
            {(onSelect) => <SongBrowser onSelect={onSelect} />}
          </SelectedSongWindow>
        </main>
      </ResponsiveLayout>
    </div>
  );
}

export default App;
