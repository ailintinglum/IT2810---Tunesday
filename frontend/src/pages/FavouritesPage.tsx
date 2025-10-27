import { useMemo } from "react";
import { useSongs } from "@/hooks/useSongs";
import { useFavourites } from "@/hooks/useFavourites";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import { HomeButton } from "@/components/HomeButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";

export default function FavouritesPage() {
  const { songs, loading, error } = useSongs();
  const { favourites } = useFavourites();

  const favouriteSongs = useMemo(() => {
    const favouriteIds = new Set(favourites.map((s) => s.id));
    return songs.filter((s) => favouriteIds.has(s.id));
  }, [songs, favourites]);

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      {/* Home Button in the corner */}
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>

      {/* Main content*/}
      <div className="mx-auto w-full max-w-7xl px-12 py-8">
        <div className="flex items-end gap-6">
          <h1 className="leading-none font-extrabold tracking-wide text-[150px]">
            Favourites
          </h1>
        </div>

        {/* The song list*/}
        <SelectedSongWindow>
          {(onSelect) => (
            <SongsTableList
              songs={favouriteSongs as Song[]}
              loading={loading}
              error={error as { message?: string } | null}
              onSelect={onSelect}
              className="mt-6"
            />
          )}
        </SelectedSongWindow>

        {/* if no favourites yet*/}
        {favouriteSongs.length === 0 && !loading && (
          <div className="mt-12 text-center text-2xl text-[#FFF6DF]/70">
            You haven’t added any favourite songs yet ❤️
          </div>
        )}
      </div>
    </ResponsiveLayout>
  );
}
