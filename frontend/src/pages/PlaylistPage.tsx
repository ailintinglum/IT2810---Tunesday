import { useState } from "react";
import { useSongs } from "@/hooks/useSongs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import PlayButton from "@/components/PlayButton";
import ShuffleButton from "@/components/ShuffleButton";
import PreviousButton from "@/components/PreviousButton";
import NextButton from "@/components/NextButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/HomeButton";
import { useParams } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GET_PLAYLIST_BY_NAME } from "@/apollo/queries";
import type { Song } from "@/types/Song";
import SongsTableList from "@/components/SongsTableList";

export default function PlaylistPage() {
  const { name: routeName } = useParams<{ name?: string }>();
  const isCustom = !!routeName;

  const playlistName = routeName ? decodeURIComponent(routeName) : "Random songs";
  const [shuffleOn, setShuffleOn] = useState(false);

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

  const listSongs = (
    isCustom ? (playlistData?.playlistByName?.songs ?? []) : randomSongs
  ) as Song[];
  const loading = isCustom ? loadingPl : loadingAll;
  const error = isCustom ? errorPl : errorAll;

  // Use the first song's cover as the playlist cover (when available)
  const coverSrc = isCustom
    ? (playlistData?.playlistByName?.songs?.find((s: Song) => !!s.cover)?.cover ?? null)
    : null;

  const { playing, togglePlayPause, next, previous, hasSongs } = useAudioPlayer(
    listSongs,
    shuffleOn
  );

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>

      <div className="mx-auto w-full max-w-7xl px-12 py-8">
        <div className="flex items-end gap-6">
          {isCustom ? (
            coverSrc ? (
              <img
                src={coverSrc}
                alt={`${playlistName} cover`}
                className="h-50 w-50 rounded-lg object-cover bg-[#242424]"
              />
            ) : (
              <img alt="" className="h-50 w-50 rounded-lg object-cover bg-[#242424]" />
            )
          ) : null}
          <h1 className="leading-none font-extrabold tracking-wide text-[150px]">{playlistName}</h1>
        </div>

        <div className="mt-6 flex items-end gap-5">
          <PreviousButton onClick={previous} disabled={!hasSongs} />
          <PlayButton playing={playing} onClick={togglePlayPause} />
          <NextButton onClick={next} disabled={!hasSongs} />
          <ShuffleButton active={shuffleOn} onClick={() => setShuffleOn((v) => !v)} />
        </div>

        <SelectedSongWindow>
          {(onSelect) => (
            <SongsTableList
              songs={listSongs}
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