import { useState } from "react";
import { Play, Pause, Shuffle, SkipBack, SkipForward, Home } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useSongs } from "@/hooks/useSongs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import MainButton from "@/components/MainButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import { useQuery } from "@apollo/client";
import { GET_PLAYLIST_BY_NAME } from "@/apollo/queries";
import type { Song } from "@/types/Song";
import SongsTableList from "@/components/SongsTableList";

/**
 * PlaylistPage is the page that shows a single playlist.
 * It uses the query GET_PLAYLIST_BY_NAME to get the data from the backend.
 *
 * Features
 * - Displays the playlist name and cover
 * - Allows users to play, pause, skip, and shuffle songs
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 *
 * @returns A React component that displays the playlist.
 */
export default function PlaylistPage() {
  // Get the playlist name from the route parameters
  const { name: routeName } = useParams<{ name?: string }>();

  // navigate function for routing to home page
  const navigate = useNavigate();

  // Function to navigate to home page
  const goHome = () => navigate("/");

  // Determine if the playlist is a custom playlist or the default "Random songs"
  const isCustom = !!routeName;

  // Decode the playlist name from the URL or use "Random songs" as default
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

  // Determine the list of songs to display
  const listSongs = (
    isCustom ? (playlistData?.playlistByName?.songs ?? []) : randomSongs
  ) as Song[];
  const loading = isCustom ? loadingPl : loadingAll;
  const error = isCustom ? errorPl : errorAll;

  // Use the first song's cover as the playlist cover (when available)
  const coverSrc = isCustom
    ? (playlistData?.playlistByName?.songs?.find((s: Song) => !!s.cover)?.cover ?? null)
    : null;

  // Audio player hook for managing playback
  const { playing, currentSong, togglePlayPause, next, previous, hasSongs } = useAudioPlayer(
    listSongs,
    shuffleOn,
  );

  // Aria-label for play/pause button
  const playAriaLabel = playing ? "Pause" : "Play";

  // Tone for shuffle button
  const shuffleTone = shuffleOn ? "orange" : "pink";

  // Class names for shuffle button styling
  const shuffleButtonClassName = [
    "inline-grid items-center justify-center transition-colors translate-y-1 sm:translate-y-2",
    shuffleOn ? "hover:text-[#FF7C2B]" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    // The PlaylistPage component uses the ResponsiveLayout component to maintain consistent layout and styling across the application.
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] pb-20 md:pb-0">
      <aside
        className="fixed top-12 right-6 md:top-8 md:right-8 z-50 hidden md:block"
        aria-label="Navigate home"
      >
        {/* main button, hidden on mobile screens */}
        <MainButton
          onClick={goHome}
          aria-label="Go back to homepage"
          title="Back to homepage"
          size="lg"
          sizeClassName="size-15"
          iconSizeOverride={30}
          variant="plain"
          tone="orange"
          className={[
            "items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
            "border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B]",
            "hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200",
            "focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer",
          ].join(" ")}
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
            <figure className="flex-shrink-0">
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
              className="leading-none font-extrabold tracking-wide text-1xl sm:text-3xl md:text-3xl lg:text-3xl break-words"
            >
              {playlistName}
            </h1>
          </div>
        </header>

        <section className="mt-6 flex items-end gap-5" aria-label="Playback controls">
          <MainButton
            onClick={previous}
            aria-label="Previous song"
            disabled={!hasSongs}
            size="sm"
            variant="outline"
            icon={(iconSize) => <SkipBack size={iconSize} />}
          />
          <MainButton
            onClick={togglePlayPause}
            aria-label={playAriaLabel}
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
          <MainButton
            onClick={next}
            aria-label="Next song"
            disabled={!hasSongs}
            size="sm"
            variant="outline"
            icon={(iconSize) => <SkipForward size={iconSize} />}
          />
          <MainButton
            aria-label="Shuffle"
            aria-pressed={shuffleOn}
            onClick={() => setShuffleOn((v) => !v)}
            size="lg"
            variant="plain"
            tone={shuffleTone}
            className={shuffleButtonClassName}
            icon={(iconSize) => <Shuffle size={iconSize} />}
          />
        </section>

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
      </main>
    </ResponsiveLayout>
  );
}
