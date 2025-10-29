import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/HomeButton";
import { useSongs } from "@/hooks/useSongs";
import SongsTableList from "@/components/SongsTableList";
import type { SearchableSong } from "../types/SearchableSong";
import SearchField from "@/components/SearchField";

function matchesQuery(song: SearchableSong, q: string): boolean {
  const queryLower = q.toLowerCase();
  const fields = [song.title, song.album, song.artist, song.genre].filter(
    (v): v is string => typeof v === "string" && v.length > 0,
  );
  return fields.some((f) => f.toLowerCase().includes(queryLower));
}

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim();

  const { songs, loading, error } = useSongs();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const filteredSongs = useMemo<SearchableSong[]>(() => {
    const list = songs as SearchableSong[];
    if (!query) return list;
    return list.filter((s) => matchesQuery(s, query));
  }, [songs, query]);

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      <div className="fixed top-4 right-4 z-50 hidden md:block">
        <HomeButton />
      </div>
      <div className="fixed top-15 right-4 z-50 block md:hidden">
        <SearchField onOpenChange={setIsSearchOpen} />
      </div>

      <div
        className={`mx-auto w-full max-w-7xl md:px-12 md:py-8 transition-opacity duration-200 ${isSearchOpen ? "opacity-0 pointer-events-none" : "opacity-100"} ${isSearchOpen ? "p-0" : "p-0"}`}
      >
        <div className="flex items-end justify-between gap-6">
          <h1 className="leading-none tracking-wide text-1xl sm:text-3xl md:text-3xl lg:text-3xl">
            {query ? `Results for "${query}"` : "Search"}
          </h1>
          <div className="text-[#FFF6DF]/70 text-xl self-end pb-2">
            {loading
              ? ""
              : `${filteredSongs.length} result${filteredSongs.length === 1 ? "" : "s"}`}
          </div>
        </div>

        <SelectedSongWindow>
          {(onSelect) => (
            <SongsTableList
              songs={filteredSongs}
              loading={loading}
              error={error as { message?: string } | null}
              onSelect={onSelect}
              className="mt-2"
            />
          )}
        </SelectedSongWindow>
      </div>
    </ResponsiveLayout>
  );
}
