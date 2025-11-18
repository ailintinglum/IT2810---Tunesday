import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftFromLine, ArrowRightFromLine, Plus, X } from "lucide-react";
import { useSidebar } from "@/contexts/SidebarContext";
import { useMutation, useQuery, ApolloError } from "@apollo/client";
import { CREATE_PLAYLIST, GET_PLAYLISTS, DELETE_PLAYLIST } from "@/apollo/queries";
import PlaylistCreateSection from "./PlaylistCreateSection";
import MainButton from "./MainButton";
import type { Playlist } from "@/types/Playlist";

/**
 * The SideBar component is responsible for displaying the sidebar that contains the user's playlists
 * It allows users to view, create and navigate to their playlists.
 *
 *
 * Accessibility
 * - Aria-labels and titles for buttons and images
 * @returns a sidebar component with playlist management features
 */
export default function SideBar() {
  // Sidebar visible on all pages
  const { isOpen, toggleSidebar } = useSidebar();

  // State for managing playlist creation form visibility
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // navigate function for routing to playlist pages
  const navigate = useNavigate();

  // Fetch playlists from the server
  const { data, loading, error } = useQuery(GET_PLAYLISTS);
  const [createPlaylist] = useMutation(CREATE_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
  });
  const [deletePlaylist] = useMutation(DELETE_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
  });

  /**
   * handleAddPlaylist - handles adding a new playlist
   * @param name - the name of the playlist
   */
  async function handleAddPlaylist(name: string) {
    console.log("=== STARTING PLAYLIST CREATION ===");
    console.log("Creating playlist with name:", name);
    console.log("Current createError state:", createError);
    
    try {
      setCreateError(null);
      console.log("About to call createPlaylist mutation");
      const result = await createPlaylist({ variables: { input: { name } } });
      console.log("Mutation result:", result);
      
      // Check for GraphQL errors even if mutation didn't throw
      if (result.errors && result.errors.length > 0) {
        console.log("GraphQL errors found in result:", result.errors);
        const message = result.errors[0].message;
        console.log("Setting error from result:", message);
        setCreateError(message);
        return;
      }
      
      console.log("Playlist created successfully");
      setCreating(false);
    } catch (error: unknown) {
      console.log("=== ERROR CAUGHT ===");
      console.error("Full error object:", error);
      console.error("Error type:", typeof error);
      console.error("Error instanceof ApolloError:", error instanceof ApolloError);
      
      let message = "Failed to create playlist";
      
      // Handle Apollo GraphQL errors
      if (error instanceof ApolloError) {
        console.log("Processing Apollo error");
        console.log("GraphQL errors:", error.graphQLErrors);
        console.log("Network error:", error.networkError);
        if (error.graphQLErrors && error.graphQLErrors.length > 0) {
          message = error.graphQLErrors[0].message;
          console.log("Using GraphQL error message:", message);
        } else if (error.networkError) {
          message = "Network error occurred";
        } else if (error.message) {
          message = error.message;
        }
      } else if (error && typeof error === "object" && "message" in error) {
        message = String(error.message);
        console.log("Using generic error message:", message);
      }
      
      console.log("Final error message to set:", message);
      setCreateError(message);
      console.log("After setCreateError, state should be:", message);
    }
    
    console.log("=== END PLAYLIST CREATION ===");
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

  // Render the sidebar component
  return (
    <aside
      id="SideBar"
      aria-label="Sidebar with personal playlists"
      className={`hidden xl:flex fixed top-0 left-0 h-screen z-20 bg-[#151819] flex-col shadow-lg border-r-2 border-[#FC517C] duration-300 ${
        isOpen ? "w-screen sm:w-60 p-4" : "w-12 p-0"
      }`}
    >
      <button
        onClick={toggleSidebar}
        aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
        title={isOpen ? "Close sidebar" : "Open sidebar"}
        className={`absolute top-1/2 -translate-y-1/2 bg-[#151819] rounded-full text-[#FF7C2B] p-1 border-2 border-[#FC517C] transition-all duration-300 hover:bg-[#FC517C] hover:text-[#151819] cursor-pointer ${
          isOpen ? "right-4 sm:right-0 sm:translate-x-1/2" : "right-0 translate-x-1/2"
        }`}
      >
        {isOpen ? <ArrowLeftFromLine size={36} /> : <ArrowRightFromLine size={36} />}
      </button>

      {/* Open state */}

      {/*When the sidebar is open, it looks like this. The sidebar renders a MainButton alongside the PlaylistCreateSection component 
          to handle the creating of new playlists.The sidebarcomponent then maps all the playlists from the database (const data) fetched 
          with the GET_PLAYLISTS query at the top of the file. This file also handles the logic behind how the first song added to the playlist
          decideds the playlist's cover image*/}
      {isOpen && (
        <>
          <section className="pt-15">
            <header className="flex items-center justify-between mb-3 border-b border-[#FF7C2B] pb-1">
              <h3 className="text-2xl text-[#FFF6DF] font-bold font-sans">MY PLAYLISTS</h3>
              {!creating && (
                <MainButton
                  onClick={() => setCreating(true)}
                  aria-label="Create playlist"
                  className="shrink-0 -mt-1"
                  size="xs"
                  tone="orange"
                  variant="outlineFill"
                  title="Create playlist"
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
          </section>

          <nav className="-mt-2 overflow-y-auto scrollbar-hide pb-4" aria-label="Playlist links">
            <ul className="mt-4 flex flex-col gap-3 md:gap-5">
              {loading && (
                <li className="text-[#FFF6DF]/70 text-sm md:text-base">Loading playlists…</li>
              )}
              {error && (
                <li className="text-red-400 text-sm md:text-base">Failed to load playlists</li>
              )}
              {!loading && !error && playlists.length === 0 && (
                <li className="text-[#FFF6DF]/70 italic text-sm md:text-base">No playlists yet</li>
              )}
              {playlists.map((pl) => (
                <li key={pl.id}>
                  <div className="group flex items-center gap-2 text-left w-full cursor-pointer rounded-lg px-1 py-1 hover:bg-[#242424] transition-colors relative">
                    <button
                      type="button"
                      className="flex items-center gap-2 flex-1 min-w-0"
                      aria-label={`Go to playlist ${pl.name}`}
                      title={`Go to playlist ${pl.name}`}
                      onClick={() => navigate(`/playlist/custom/${encodeURIComponent(pl.name)}`)}
                    >
                      {pl.songs?.[0]?.cover ? (
                        <img
                          src={pl.songs[0].cover}
                          alt={`${pl.name} cover`}
                          aria-label="Playlist cover image"
                          title="Playlist cover image"
                          className="h-6 w-6 md:h-8 md:w-8 rounded-md object-cover bg-[#2E3335] group-hover:opacity-90 transition shrink-0 cursor-pointer"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="h-6 w-6 md:h-8 md:w-8 rounded-md bg-[#2E3335] group-hover:opacity-90 transition shrink-0"
                        />
                      )}
                      <span className="text-[#FFF6DF] text-lg md:text-xl transition-colors truncate group-hover:text-[#FF7C2B] font-sans">
                        {pl.name}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded text-red-400 hover:text-red-300 shrink-0"
                      aria-label={`Delete playlist ${pl.name}`}
                      title={`Delete playlist ${pl.name}`}
                      onClick={(e) => handleDeletePlaylist(pl.id, pl.name, e)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </aside>
  );
}
