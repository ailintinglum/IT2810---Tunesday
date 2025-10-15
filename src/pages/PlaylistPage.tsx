import { useState } from "react";
import { useSongs } from "@/hooks/useSongs";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import PlayButton from "@/components/PlayButton";
import ShuffleButton from "@/components/ShuffleButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/HomeButton";
import { useParams } from "react-router-dom";
import { gql, useQuery } from "@apollo/client";

const GET_PLAYLIST_BY_NAME = gql`
  query GetPlaylistByName($name: String!) {
    playlistByName(name: $name) {
      id
      name
      songIds
      createdAt
      songs {
        id
        title
        artist
        album
        duration
        cover
      }
    }
  }
`;

export default function PlaylistPage() {
  const { name: routeName } = useParams<{ name?: string }>();
  const isCustom = !!routeName;

  const playlistName = routeName ? decodeURIComponent(routeName) : "Random songs";
  const [shuffleOn, setShuffleOn] = useState(false);

  // Random/default: all songs
  const { songs: randomSongs, loading: loadingAll, error: errorAll } = useSongs();

  // Custom: playlist with resolved songs
  const {
    data: playlistData,
    loading: loadingPl,
    error: errorPl,
  } = useQuery(GET_PLAYLIST_BY_NAME, {
    variables: { name: playlistName },
    skip: !isCustom,
    fetchPolicy: "cache-and-network",
  });

  const listSongs = isCustom ? (playlistData?.playlistByName?.songs ?? []) : randomSongs;
  const loading = isCustom ? loadingPl : loadingAll;
  const error = isCustom ? errorPl : errorAll;

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>

      <div className="mx-auto w-full max-w-7xl px-12 py-8">
        <div className="flex items-end gap-6">
          {isCustom ? (
            <div
              aria-hidden="true"
              className="h-50 w-50 rounded-lg bg-[#242424]/30 border border-[#242424]/60"
            />
          ) : (
            <img alt="" className="h-50 w-50 rounded-lg object-cover bg-[#242424]" />
          )}
          <h1 className="leading-none font-extrabold tracking-wide text-[150px]">{playlistName}</h1>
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
          {(onSelect) => (
            <>
              <div className="mt-8 grid grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_6rem] items-end text-xl font-extrabold text-[#FF7C2B] tracking-wide border-b border-[#FC517C] pb-1">
                <span className="text-left">Title</span>
                <span className="-ml-0.5">Album</span>
                <span className="text-right">Length</span>
              </div>

              {loading ? (
                <div className="mt-8 text-center text-[#FFF6DF]/70">Loading…</div>
              ) : error ? (
                <div className="mt-8 text-center text-red-400">Error: {error.message}</div>
              ) : listSongs.length === 0 ? (
                <div className="mt-10 text-center italic text-[#FFF6DF]/70">
                  <div className="h-px w-full bg-[#FC517C] mb-8" />
                  This playlist is empty.
                </div>
              ) : (
                <ul className="mt-2">
                  {listSongs.map((song: any) => (
                    <li key={song.id}>
                      <button
                        type="button"
                        onClick={() =>
                          onSelect({
                            id: song.id,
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
                          <span className="font-semibold text-[#FFF6DF]">{song.title}</span>
                        </div>
                        <div className="text-[#FFF6DF]">{song.album}</div>
                        <div className="text-right text-[#FFF6DF]">{song.duration || "0:00"}</div>
                      </button>
                      <div className="h-px w-full bg-[#FC517C]" />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </SelectedSongWindow>
      </div>
    </ResponsiveLayout>
  );
}
