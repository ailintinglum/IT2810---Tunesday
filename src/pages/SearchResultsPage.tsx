import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useSearch } from "@/hooks/useSearch";
import type { Song } from "@/hooks/useSongs";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/HomeButton";

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";
  
  const { songs, loading, error } = useSearch(query);

  useEffect(() => {
    if (!query.trim()) {
      navigate("/");
      return;
    }
  }, [query, navigate]);

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      {/* Home Button */}
      <div className="fixed top-6 right-12 z-50">
        <HomeButton />
      </div>

      {/* page itself */}
      <div className="w-full pl-4 pr-12 py-8">

        {/* Header - Simple without image */}
        <div className="mb-8 text-left">
          <h1 className="text-6xl font-extrabold tracking-wide text-[#FFF6DF] mb-4 text-left">
            Search Results
          </h1>
          <p className="text-xl text-[#FFF6DF]/80 text-left">
            Results for "{query}" • {songs.length} songs found
          </p>
        </div>

        <SelectedSongWindow>
          {(onSelect) => (
            <>
              {loading ? (
                <div className="mt-10 text-[#FFF6DF]/70">
                  <div className="h-px w-full bg-[#FC517C] mb-8" />
                  Searching...
                </div>
              ) : error ? (
                <div className="mt-10 text-red-400">
                  <div className="h-px w-full bg-[#FC517C] mb-8" />
                  Error: {error.message}
                </div>
              ) : songs.length === 0 ? (
                <div className="mt-10 italic text-[#FFF6DF]/70">
                  <div className="h-px w-full bg-[#FC517C] mb-8" />
                  No songs found for "{query}". Try searching for different terms.
                </div>
              ) : (
                <>
                  {/* Column headers */}
                  <div className="mt-8 grid grid-cols-[minmax(12rem,1fr)_minmax(8rem,1fr)_minmax(10rem,1fr)_minmax(8rem,1fr)_6rem] items-end text-xl font-extrabold text-[#FF7C2B] tracking-wide border-b border-[#FC517C] pb-1">
                    <span className="text-left">Title</span>
                    <span className="-ml-0.5">Artist</span>
                    <span className="-ml-0.5">Album</span>
                    <span className="-ml-0.5">Genre</span>
                    <span className="text-right">Length</span>
                  </div>

                  {/* Search results list */}
                  <ul className="mt-2">
                    {songs.map((song: Song) => (
                      <li key={song.id}>
                        <button
                          type="button"
                          onClick={() =>
                            onSelect({
                              title: song.title,
                              artist: song.artist,
                              album: song.album,
                              duration: song.duration || "0:00",
                              cover: song.cover,
                            })
                          }
                          className="grid w-full grid-cols-[minmax(12rem,1fr)_minmax(8rem,1fr)_minmax(10rem,1fr)_minmax(8rem,1fr)_6rem] items-center gap-4 py-3 text-left hover:bg-white/5 rounded-md transition"
                        >
                          <div className="flex items-center gap-5">
                            <img
                              src={song.cover}
                              alt=""
                              className="h-10 w-10 rounded-md object-cover bg-[#242424]"
                            />
                            <span className="font-semibold text-[#FFF6DF]">
                              {song.title}
                            </span>
                          </div>
                          <div className="text-[#FFF6DF]">{song.artist}</div>
                          <div className="text-[#FFF6DF]">{song.album}</div>
                          <div className="text-[#FFF6DF]">{song.genre}</div>
                          <div className="text-right text-[#FFF6DF]">
                            {song.duration || "0:00"}
                          </div>
                        </button>
                        <div className="h-px w-full bg-[#FC517C]" />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </SelectedSongWindow>
      </div>
    </ResponsiveLayout>
  );
}