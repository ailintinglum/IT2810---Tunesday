import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/HomeButton";
import { useSongs } from "@/hooks/useSongs";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/apollo/queries";

type SearchableSong = Song & {
  artist?: string;
  genre?: string;
};

function matchesQuery(song: SearchableSong, q: string): boolean {
  const queryLower = q.toLowerCase();
  const fields = [song.title, song.album, song.artist, song.genre].filter(
    (v): v is string => typeof v === "string" && v.length > 0
  );
  return fields.some((f) => f.toLowerCase().includes(queryLower));
}

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const query = (params.get("q") || "").trim();

  const { songs, loading, error } = useSongs();

  const filteredSongs = useMemo<SearchableSong[]>(() => {
    const list = songs as SearchableSong[];
    if (!query) return list;
    return list.filter((s) => matchesQuery(s, query));
  }, [songs, query]);

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>

      <div className="mx-auto w-full max-w-7xl px-12 py-8">
        <div className="flex items-end justify-between gap-6">
          <h1 className="leading-none font-extrabold tracking-wide text-[88px]">
            {query ? `Results for “${query}”` : "Search"}
          </h1>
          <div className="text-[#FFF6DF]/70 text-xl self-end pb-2">
            {loading ? "" : `${filteredSongs.length} result${filteredSongs.length === 1 ? "" : "s"}`}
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