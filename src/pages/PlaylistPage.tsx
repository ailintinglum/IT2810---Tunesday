import { useState } from "react";
import { useSongs } from "@/hooks/useSongs";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import PlayButton from "@/components/PlayButton";
import ShuffleButton from "@/components/ShuffleButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/HomeButton";
import karpe from "@/assets/karpe.jpg";
import { useParams } from "react-router-dom";

export default function PlaylistPage() {
  const { name: routeName } = useParams<{ name?: string }>();
  const isCustom = !!routeName;

  // Decoded display name (custom) or fallback for the random playlist
  const playlistName = routeName
    ? decodeURIComponent(routeName)
    : "Random songs";
  
  const [shuffleOn, setShuffleOn] = useState(false);
  
  // Fetch songs from GraphQL API
  const { songs, loading, error } = useSongs();

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      {/* Home Button */}
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>
      
      {/* page itself */}
      <div className="mx-auto w-full max-w-7xl px-12 py-8">

        {/* Header */}
        <div className="flex items-end gap-6">
          {isCustom ? (
            <div
              aria-hidden="true"
              className="h-50 w-50 rounded-lg bg-[#242424]/30 border border-[#242424]/60"
            />
          ) : (
            <img
              src={karpe} // static cover image for the random songs playlist
              alt=""
              className="h-50 w-50 rounded-lg object-cover bg-[#242424]"
            />
          )}
          <h1 className="leading-none font-extrabold tracking-wide text-[150px]">
            {playlistName}
          </h1>
        </div>

        <div className="mt-6 flex items-end gap-5">
          <PlayButton ariaLabel="Play playlist" />
          <ShuffleButton
            active={shuffleOn}
            onClick={() => setShuffleOn((v) => !v)}
            ariaLabel="Shuffle"
          />
        </div>

        <SelectedSongWindow>
          {(onSelect) =>
            isCustom ? (
              <div className="mt-10 text-center italic text-[#FFF6DF]/70">
                <div className="h-px w-full bg-[#FC517C] mb-8" />
                This playlist is empty.
              </div>
            ) : (
              <>

                {/* Column headers */}
                <div className="mt-8 grid grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_6rem] items-end text-xl font-extrabold text-[#FF7C2B] tracking-wide border-b border-[#FC517C] pb-1">
                  <span className="text-left">Title</span>
                  <span className="-ml-0.5">Album</span>
                  <span className="text-right">Length</span>
                </div>
                
              {/* Songs list (loaded from database) */}
              {loading ? (
                <div className="mt-8 text-center text-[#FFF6DF]/70">
                  Loading songs...
                </div>
              ) : error ? (
                <div className="mt-8 text-center text-red-400">
                  Error loading songs: {error.message}
                </div>
              ) : (
                <ul className="mt-2">
                  {songs.map((song) => (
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
                        className="grid w-full grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_6rem] items-center gap-4 py-3 text-left hover:bg-white/5 rounded-md transition"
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
                        <div className="text-[#FFF6DF]">{song.album}</div>
                        <div className="text-right text-[#FFF6DF]">
                          {song.duration || "0:00"}
                        </div>
                      </button>
                      <div className="h-px w-full bg-[#FC517C]" />
                    </li>
                  ))}
                </ul>
              )}
              </>
            )
          }
        </SelectedSongWindow>
      </div>
    </ResponsiveLayout>
  );
}
