import { useState } from "react";
import { useSongs } from "@/hooks/useSongs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import PlayButton from "@/components/buttons/PlayButton";
import ShuffleButton from "@/components/buttons/ShuffleButton";
import PreviousButton from "@/components/buttons/PreviousButton";
import NextButton from "@/components/buttons/NextButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { HomeButton } from "@/components/buttons/HomeButton";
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

  const { playing, currentSong, togglePlayPause, next, previous, hasSongs } = useAudioPlayer(
    listSongs,
    shuffleOn
  );

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      <div className="fixed top-12 right-6 md:top-8 md:right-8 z-50">
        <HomeButton />
      </div>

      <div className="w-full px-2 md:px-4 lg:px-8 py-2 md:py-4 lg:py-6">
        {/* Responsive Header */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 mb-6">
          {isCustom && (
            <div className="flex-shrink-0">
              {coverSrc ? (
                <img
                  src={coverSrc}
                  alt={`${playlistName} cover`}
                  className="h-32 w-32 sm:h-40 sm:w-40 md:h-48 md:w-48 lg:h-50 lg:w-50 rounded-lg object-cover bg-[#242424]"
                />
              ) : (
                <div className="h-32 w-32 sm:h-40 sm:w-40 md:h-48 md:w-48 lg:h-50 lg:w-50 rounded-lg bg-[#242424]" />
              )}
            </div>
          )}
          
          <div className="min-w-0 flex-1">
            <h1 className="leading-none font-extrabold tracking-wide text-1xl sm:text-3xl md:text-3xl lg:text-3xl break-words">
              {playlistName}
            </h1>
          </div>
        </div>

        <div className="mt-6 flex items-end gap-5">
          <PreviousButton onClick={previous} disabled={!hasSongs} />
          <PlayButton playing={playing} onClick={togglePlayPause} />
          <NextButton onClick={next} disabled={!hasSongs} />
          <ShuffleButton
            active={shuffleOn}
            onClick={() => setShuffleOn((v) => !v)}
            className="translate-y-1 sm:translate-y-4"
          />
        </div>

        {/* Songs Table */}
        <SelectedSongWindow>
          {(onSelect) => (
            <SongsTableList
              songs={listSongs}
              loading={loading}
              error={error as { message?: string } | null}
              onSelect={onSelect}
              activeSongId={currentSong?.id ?? null}
              className="mt-2"
            />
          )}
        </SelectedSongWindow>
      </div>
    </ResponsiveLayout>
  );
}
