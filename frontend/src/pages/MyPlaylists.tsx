import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Home } from "lucide-react";
import PlaylistCreateSection from "@/components/PlaylistCreateSection";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import type { Playlist } from "@/types/Playlist";
import { GET_PLAYLISTS, CREATE_PLAYLIST, DELETE_PLAYLIST } from "@/apollo/queries";
import { useMutation, useQuery, ApolloError } from "@apollo/client";
import MainButton from "@/components/MainButton";
import { X } from "lucide-react";

/**
 * MyPlaylists is the page that shows all the user's playlists instead of the sidebar when using
 * mobile screens.
 * It uses the query GET_PLAYLISTS to get the data from the backend.
 *
 * Features
 * - Displays a list of the user's playlists
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 *
 * @returns A React component that displays the user's playlists.
 */
export default function MyPlaylists() {
  // State for managing playlist creation form visibility
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // navigate function for routing to playlist pages
  const navigate = useNavigate();

  // Function to navigate to home page
  const goHome = () => navigate("/");

  // Class names for the home button styling, used in the className tag for the MainButton component. Hidden on mobile screens, otherwise displayed in the top right corner
  const homeButtonClassName = [
    "items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
    "border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B]",
    "hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200",
    "focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer",
  ].join(" ");

  // Fetch playlists from the server
  const { data, loading, error } = useQuery(GET_PLAYLISTS);

  // Mutation to create a new playlist
  const [createPlaylist] = useMutation(CREATE_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
  });
  
  // Mutation to delete a playlist
  const [deletePlaylist] = useMutation(DELETE_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
  });

  /**
   * handleAddPlaylist - handles adding a new playlist
   *
   * @param name - the name of the new playlist
   */
  async function handleAddPlaylist(name: string) {
    try {
      setCreateError(null);
      const result = await createPlaylist({ variables: { input: { name } } });
      
      // Check for GraphQL errors even if mutation didn't throw
      if (result.errors && result.errors.length > 0) {
        const message = result.errors[0].message;
        setCreateError(message);
        return;
      }
      
      setCreating(false);
    } catch (error: unknown) {
      let message = "Failed to create playlist";
      
      // Handle Apollo GraphQL errors
      if (error instanceof ApolloError) {
        if (error.graphQLErrors && error.graphQLErrors.length > 0) {
          message = error.graphQLErrors[0].message;
        } else if (error.networkError) {
          message = "Network error occurred";
        } else if (error.message) {
          message = error.message;
        }
      } else if (error && typeof error === "object" && "message" in error) {
        message = String(error.message);
      }
      
      setCreateError(message);
    }
  }

  /**
   * handleDeletePlaylist - handles deleting a playlist
   * @param playlistId - the ID of the playlist to delete
   * @param playlistName - the name of the playlist (for confirmation)
   */
  async function handleDeletePlaylist(
    playlistId: string,
    playlistName: string,
    e: React.MouseEvent,
  ) {
    e.stopPropagation(); // Prevent navigation when clicking delete
    
    if (confirm(`Are you sure you want to delete the playlist "${playlistName}"?`)) {
      try {
        await deletePlaylist({ variables: { id: playlistId } });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Unknown error";
        alert(`Failed to delete playlist: ${message}`);
      }
    }
  }

  // Map playlists to the component's state
  const playlists: Playlist[] = data?.playlists ?? [];

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] font-bold pb-20">
      <aside className="fixed top-4 right-4 z-50 hidden lg:block" aria-label="Navigate home">
        <MainButton
          onClick={goHome}
          aria-label="Go back to homepage"
          title="Back to homepage"
          size="lg"
          sizeClassName="size-15"
          iconSizeOverride={30}
          variant="plain"
          tone="orange"
          className={homeButtonClassName}
          icon={(iconSize) => <Home size={iconSize} />}
        />
      </aside>
      <main className="w-full py-8 px-4 overflow-x-hidden" aria-labelledby="my-playlists-heading">
        {/* Header med tittel og knapp side ved side */}
        <header className="flex w-full flex-wrap items-center justify-between gap-3 mb-6 border-b border-[#FC517C]/30 pb-3">
          <h1
            id="my-playlists-heading"
            className="flex-1 min-w-0 whitespace-nowrap text-3xl leading-tight tracking-wide font-extrabold tracking-wide text-[#FFF6DF]"
            style={{ fontSize: "clamp(2.5rem, 10vw, 5rem)" }}
          >
            MY PLAYLISTS
          </h1>
          {!creating && (
            <MainButton
              onClick={() => setCreating(true)}
              aria-label="Create playlist"
              className="shrink-0 -mt-1 h-8 w-8 md:h-10 md:w-10 font-thin"
              size="xs"
              tone="orange"
              variant="outlineFill"
              icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
            />
          )}
        </header>

        <PlaylistCreateSection
          creating={creating}
          onAdd={handleAddPlaylist}
          onCancel={() => {
            setCreating(false);
            setCreateError(null);
          }}
          error={createError || undefined}
        />

        {loading && <p className="text-[#FFF6DF]/70 font-sans">Loading playlists...</p>}
        {error && <p className="text-red-400 font-sans">Failed to load playlists</p>}

        <ul className="space-y-2 mt-6 w-full">
          {playlists.map((playlist) => (
            <li key={playlist.id}>
              <div className="group flex items-center font-sans gap-3 p-3 rounded  bg-[#232628] hover:bg-[#2E3335] cursor-pointer transition w-full relative">
                <button
                  type="button"
                  className="flex items-center gap-3 flex-1 min-w-0 font-medium"
                  onClick={() => navigate(`/playlist/custom/${encodeURIComponent(playlist.name)}`)}
                >
                  {playlist.songs?.[0]?.cover ? (
                    <img
                      src={playlist.songs[0].cover}
                      alt={`${playlist.name} cover`}
                      className="w-10 h-10 rounded object-cover"
                    />
                  ) : (
                    <span className="w-10 h-10 bg-[#444] rounded flex items-center justify-center text-xl text-[#FFF6DF] font-bold">
                      {playlist.name[0]?.toUpperCase()}
                    </span>
                  )}
                  <span className="text-lg text-[#FFF6DF]">{playlist.name}</span>
                </button>
                <button
                  type="button"
                  className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded text-red-400 hover:text-red-300 shrink-0"
                  aria-label={`Delete playlist ${playlist.name}`}
                  title={`Delete playlist ${playlist.name}`}
                  onClick={(e) => handleDeletePlaylist(playlist.id, playlist.name, e)}
                >
                  <X size={24} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </ResponsiveLayout>
  );
}
