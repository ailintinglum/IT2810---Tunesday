import { useQuery } from "@apollo/client";
import { GET_FAVOURITES } from "@/apollo/queries";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import { HomeButton } from "@/components/HomeButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";

export default function FavouritesPage() {
  const { data, loading, error } = useQuery(GET_FAVOURITES, {
    fetchPolicy: "cache-and-network",
  });

  const favouriteSongs: Song[] = data?.favouriteSongs ?? [];

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>

      <div className="mx-auto w-full max-w-7xl px-3 py-2 md:px-12 md:py-8">
        <h1 className="leading-none font-extrabold tracking-wide text-3xl sm:text-5xl md:text-7xl lg:text-8xl">FAVOURITES</h1>

        <SelectedSongWindow>
          {(onSelect) => (
            <SongsTableList
              songs={favouriteSongs}
              loading={loading}
              error={error}
              onSelect={onSelect}
              className="mt-6"
            />
          )}
        </SelectedSongWindow>

        {!loading && favouriteSongs.length === 0 && (
          <div className="mt-12 text-center text-2xl text-[#FFF6DF]/70">
            You haven't added any favourite songs yet ❤️
          </div>
        )}

        {error && (
          <div className="text-red-400 text-lg font-mono mt-6">{String(error.message)}</div>
        )}
      </div>
    </ResponsiveLayout>
  );
}
