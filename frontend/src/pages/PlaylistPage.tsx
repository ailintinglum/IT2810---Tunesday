import { useMemo, useState } from "react";
import { Play, Pause, Shuffle, SkipBack, SkipForward, Home } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useSongs } from "@/hooks/useSongs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import MainButton from "@/components/MainButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { useQuery, useMutation } from "@apollo/client";
import { GET_PLAYLIST_BY_NAME, REMOVE_SONG_FROM_PLAYLIST } from "@/apollo/queries";
import type { Song } from "@/types/Song";
import SongsTableList from "@/components/SongsTableList";

/**
 * PlaylistPage is the page that shows a single playlist, and its containing songs.
 * It uses the query GET_PLAYLIST_BY_NAME to get the data from the backend.
 *
 * Features
 * - Displays the playlist name and cover
 * - Allows users to play, pause, skip, and shuffle songs
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 * @returns A React component that displays the playlist.
 */
export default function PlaylistPage() {
  const { name: routeName } = useParams<{ name?: string }>();
  const navigate = useNavigate();

  const isCustom = !!routeName;
  const playlistName = routeName ? decodeURIComponent(routeName) : "Random songs";

  // State for shuffle mode
  const [shuffleOn, setShuffleOn] = useState(false);

  // Fetch songs using the custom hook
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

  const songs = useMemo(
    () => (isCustom ? (playlistData?.playlistByName?.songs ?? []) : randomSongs),
    [isCustom, playlistData?.playlistByName?.songs, randomSongs],
  );
  const loading = isCustom ? loadingPl : loadingAll;
  const error = isCustom ? errorPl : errorAll;

  // Audio player hook for managing playback
  const {
    playing,
    currentSong,
    togglePlayPause,
    playSongById,
    next,
    previous,
    hasSongs,
    errorMessage,
    playbackQueue,
  } = useAudioPlayer(songs, shuffleOn);

  const displaySongs = useMemo(() => {
    if (!shuffleOn || !playbackQueue?.length) return songs;

    const validQueue = playbackQueue.filter(Boolean) as Song[];
    const queueIds = new Set(validQueue.map((song) => song.id));

    const orderedSongs = validQueue
      .map((queueSong) => songs.find((song: Song) => song.id === queueSong.id))
      .filter(Boolean) as Song[];

    const remainingSongs = songs.filter((song: Song) => !queueIds.has(song.id));

    return [...orderedSongs, ...remainingSongs];
  }, [songs, shuffleOn, playbackQueue]);

  const coverSrc = isCustom ? songs.find((s: Song) => s.cover)?.cover : null;

  // removing songs from playlist
  const [removeSongFromPlaylist] = useMutation(REMOVE_SONG_FROM_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLIST_BY_NAME, variables: { name: playlistName } }],
  });

  // Handler for removing a song from the playlist
  const handleRemoveSong = async (song: Song) => {
    if (!isCustom || !playlistData?.playlistByName?.id) return;

    try {
      await removeSongFromPlaylist({
        variables: { playlistId: playlistData.playlistByName.id, songId: song.id },
      });
    } catch (error) {
      console.error("Error removing song from playlist:", error);
    }
  };

  return (
    // The PlaylistPage component uses the ResponsiveLayout component to maintain consistent layout and styling across the application.
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      {/*Desktop home button*/}
      <aside className="fixed top-4 right-4 z-50 hidden lg:block" aria-label="Navigate home">
        <MainButton
          onClick={() => navigate("/")}
          aria-label="Go back to homepage"
          title="Back to homepage"
          size="lg"
          sizeClassName="size-15"
          iconSizeOverride={30}
          variant="plain"
          tone="orange"
          className="items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e] border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B] hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200 focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer"
          icon={(iconSize) => <Home size={iconSize} />}
        />
      </aside>

      <main
        className="w-full px-2 md:px-4 lg:px-8 py-2 md:py-4 lg:py-6"
        aria-labelledby="playlist-heading"
      >
        {/* Responsive Header */}
        <header className="flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6 mb-6">
          {isCustom && (
            <figure className="shrink-0">
              {coverSrc ? (
                <img
                  src={coverSrc}
                  alt={`${playlistName} cover`}
                  className="h-32 w-32 sm:h-40 sm:w-40 md:h-48 md:w-48 lg:h-50 lg:w-50 rounded-lg object-cover bg-[#242424]"
                />
              ) : (
                <span
                  className="h-32 w-32 sm:h-40 sm:w-40 md:h-48 md:w-48 lg:h-50 lg:w-50 rounded-lg bg-[#242424]"
                  aria-hidden="true"
                />
              )}
            </figure>
          )}

          <div className="min-w-0 flex-1">
            <h1
              id="playlist-heading"
              className="leading-none font-extrabold tracking-wide text-1xl sm:text-3xl md:text-3xl lg:text-3xl wrap-break-word"
            >
              {playlistName}
            </h1>
          </div>
        </header>

        <section className="mt-6 flex items-center gap-5" aria-label="Playback controls">
          {/*Previous button*/}
          <MainButton
            onClick={previous}
            aria-label="Previous song"
            disabled={!hasSongs}
            size="sm"
            variant="outline"
            icon={(iconSize) => <SkipBack size={iconSize} />}
          />
          {/*Pause/play button*/}
          <MainButton
            onClick={togglePlayPause}
            aria-label={playing ? "Pause" : "Play"}
            size="lg"
            variant="outline"
            icon={(iconSize) =>
              playing ? (
                <Pause size={iconSize} />
              ) : (
                <Play size={iconSize} className="translate-x-0.5" />
              )
            }
          />
          {/*Next button*/}
          <MainButton
            onClick={next}
            aria-label="Next song"
            disabled={!hasSongs}
            size="sm"
            variant="outline"
            icon={(iconSize) => <SkipForward size={iconSize} />}
          />
          {/*Shuffle button*/}
          <MainButton
            aria-label="Shuffle"
            aria-pressed={shuffleOn}
            onClick={() => setShuffleOn(!shuffleOn)}
            size="lg"
            variant="plain"
            tone={shuffleOn ? "orange" : "pink"}
            icon={(iconSize) => <Shuffle size={iconSize} />}
          />
        </section>

        {/* Error Message */}
        {errorMessage && (
          <div className="mt-4 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm font-sans text-center px-3 py-2">
            {errorMessage}
          </div>
        )}

        {/* Songs Table */}
        <SelectedSongWindow
          playing={playing}
          onTogglePlay={togglePlayPause}
          activeSongId={currentSong?.id ?? null}
          onPlay={(song: Song) => playSongById(song.id)}
        >
          {(onSelect) => (
            <SongsTableList
              songs={displaySongs}
              loading={loading}
              error={error as { message?: string } | null}
              onSelect={onSelect}
              activeSongId={currentSong?.id ?? null}
              className="mt-2 [&_span:nth-child(2)]:pl-0 [&_span:nth-child(3)]:pl-5 [&_span:nth-child(4)]:pl-8 [&_span:nth-child(5)]:pl-10"
              emptyStateMessage="This playlist doesn't have any songs yet."
              showRemoveButton={isCustom}
              onRemoveSong={handleRemoveSong}
            />
          )}
        </SelectedSongWindow>
      </main>
    </ResponsiveLayout>
  );
}
