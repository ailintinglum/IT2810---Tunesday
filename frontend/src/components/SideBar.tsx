import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftFromLine, ArrowRightFromLine, Plus } from "lucide-react";
import { useSidebar } from "@/contexts/SidebarContext";
import { useMutation, useQuery } from "@apollo/client";
import { CREATE_PLAYLIST, GET_PLAYLISTS } from "@/apollo/queries";
import PlaylistCreateSection from "./PlaylistCreateSection";
import MainButton from "./MainButton";
import type { Playlist } from "@/types/Playlist";

/**
 * The SideBar component is responsible for displaying the sidebar that contains the user's playlists
 * It allows users to view, create and navigate to their playlists.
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

  // navigate function for routing to playlist pages
  const navigate = useNavigate();

  // Fetch playlists from the server
  const { data, loading, error } = useQuery(GET_PLAYLISTS);
  const [createPlaylist] = useMutation(CREATE_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
  });

  /**
   * handleAddPlaylist - handles adding a new playlist
   * @param name - the name of the playlist
   */
  async function handleAddPlaylist(name: string) {
    await createPlaylist({ variables: { input: { name } } });
    setCreating(false);
  }

  // Map playlists to the component's state
  const playlists: Playlist[] = data?.playlists ?? [];

  // Render the sidebar component
  return (
    <div id="SideBar" className="hidden md:block fixed top-0 left-0 h-screen z-20">
      {/* Mobile overlay background - only for tablet when sidebar might overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-10"
          onClick={toggleSidebar}
        />
      )}

      {/*The sidebar component itself.
      It uses the useSidebar context to manage its open/close stage.
      It also imports the ArrowLeftFromLine and ArrowRightFromLine icons from the lucide-react library*/}
      <div id="SideBar" className="fixed top-0 left-0 h-screen z-20">
        <aside
          className={`h-full ${isOpen ? "w-screen sm:w-60 p-4" : "w-12 p-0"} bg-[#151819] flex flex-col shadow-lg border-r-2 border-[#FC517C] duration-300`}
        >
          <button
            onClick={toggleSidebar}
            aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
            title={isOpen ? "Close sidebar" : "Open sidebar"}
            className={`absolute top-1/2 -translate-y-1/2 bg-[#151819] rounded-full text-[#FF7C2B] p-1 border-2 border-[#FC517C] transition-all duration-300 cursor-pointer ${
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
              <div className="pt-15">
                <div className="flex items-center justify-between mb-3 border-b-1 border-[#FF7C2B] pb-1">
                  <h3 className="text-2xl text-[#FFF6DF] font-bold">My playlists</h3>
                  {!creating && (
                    <MainButton
                      onClick={() => setCreating(true)}
                      aria-label="Create playlist"
                      className="shrink-0 -mt-1"
                      size="xs"
                      tone="orange"
                      variant="outlineFill"
                      icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
                    />
                  )}
                </div>

                <PlaylistCreateSection
                  creating={creating}
                  onAdd={handleAddPlaylist}
                  onCancel={() => setCreating(false)}
                />
              </div>

              <div className="-mt-2 overflow-y-auto scrollbar-hide pb-4">
                <ul className="mt-4 flex flex-col gap-3 md:gap-5">
                  {loading && (
                    <li className="text-[#FFF6DF]/70 text-sm md:text-base">Loading playlists…</li>
                  )}
                  {error && (
                    <li className="text-red-400 text-sm md:text-base">Failed to load playlists</li>
                  )}
                  {!loading && !error && playlists.length === 0 && (
                    <li className="text-[#FFF6DF]/70 italic text-sm md:text-base">
                      No playlists yet
                    </li>
                  )}
                  {playlists.map((pl) => (
                    <li key={pl.id}>
                      <button
                        type="button"
                        className="group flex items-center gap-2 text-left w-full"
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
                            className="h-6 w-6 md:h-8 md:w-8 rounded-md object-cover bg-[#2E3335] group-hover:opacity-90 transition flex-shrink-0"
                          />
                        ) : (
                          <div className="h-6 w-6 md:h-8 md:w-8 rounded-md bg-[#2E3335] group-hover:opacity-90 transition flex-shrink-0" />
                        )}
                        <span className="text-[#FFF6DF] text-lg md:text-xl transition-colors truncate group-hover:text-[#FF7C2B]">
                          {pl.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
