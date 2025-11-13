import { useEffect, useRef, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import SongCard from "./SongCard";
import MainButton from "./MainButton";
import { useMutation, useQuery } from "@apollo/client";
import type { Reference } from "@apollo/client";
import { GET_PLAYLISTS, ADD_SONG_TO_PLAYLIST, TOGGLE_FAVOURITE } from "../apollo/queries";
import type { Song } from "../types/Song";

/**
 * Props for SelectedSongWindow component
 * @property children - A render prop that provides a function to select a song
 * When onSelect is called with a song, the SelectedSongWindow will display that song's details
 */
type ManagerProps = {
  children: (onSelect: (song: Song) => void) => ReactNode;
};

/**
 * Converts a duration string or number to seconds.
 * @param d - The duration to convert, either as a string (e.g. "3:45") or a number (in seconds).
 * @returns The duration in seconds, or undefined if the input is invalid.
 */
function durationToSeconds(d?: string | number) {
  if (d == null) return undefined;

  if (typeof d === "number") return d;

  if (typeof d === "string") {
    const parts = d.split(":").map(Number);
    if (parts.length === 2 && parts.every(Number.isFinite)) {
      return parts[0] * 60 + parts[1];
    }
  }

  return undefined;
}

/**
 * SelectedSongWindow component displays a modal window with details of a selected song.
 * It allows users to add the song to a playlist or toggle its favourite status.
 * Accessibility:
 * - Aria-labels and roles for dialog and menu
 * @param children - A render prop that provides a function to select a song
 * @returns a modal window with song details and options to add to playlist or toggle favourite
 */
export default function SelectedSongWindow({ children }: ManagerProps) {
  const [selected, setSelected] = useState<Song | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const modalRef = useRef<HTMLElement | null>(null);

  const { data: playlistsData } = useQuery(GET_PLAYLISTS, {
    fetchPolicy: "cache-and-network",
  });

  /**
   * addSongToPlaylist mutation to add a song to a specified playlist.
   * It refetches the GET_PLAYLISTS query to update the UI.
   * The update function ensures the Apollo cache reflects the change immediately.
   *
   * update(cache, { data }) handles updating the cache after the mutation.
   * It modifies the specific playlist's songIds field to include the newly added song.
   * using a Set ensures no duplicate song IDs are added.
   * @returns a function to call the mutation and an object with the loading state
   */
  const [addSongToPlaylist, { loading: adding }] = useMutation(ADD_SONG_TO_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
    // Ensure UI reflects the change even before a new query runs
    update(cache, { data }) {
      const updated = data?.addSongToPlaylist;
      // if payload misses id or songIds, do not update cache
      if (!updated?.id || !updated?.songIds) return;

      cache.modify({
        // find playlist-object in the cache through identify (typename + id)
        id: cache.identify({ __typename: "Playlist", id: updated.id }),
        fields: {
          // songIds can be saved as an array or reference normalized to an array
          songIds(existing: string[] | Reference = []) {
            const current = Array.isArray(existing) ? existing : [];
            // use a set to ensure unique id's
            const set = new Set(current);
            // updated.songIds is expected to be an array with string id's
            updated.songIds.forEach((s: string) => set.add(s));
            return Array.from(set);
          },
        },
      });
    },
  });

  /**
   * toggleFavourite mutation to toggle the favourite status of a song.
   * @returns a function to call the mutation
   */
  const [toggleFavourite] = useMutation(TOGGLE_FAVOURITE);

  /**
   * handleAdd adds the selected song to the specified playlist.
   * - verifies that the selected song exists and has an id
   * - calls the addSongToPlaylist mutation with the playlistId and songId
   * - closes the menu and the selected song window upon success
   * - updates the browser history to remove any query parameters
   * @param playlistId The ID of the playlist to add the song to.
   * @returns A promise that resolves when the mutation is complete.
   */
  async function handleAdd(playlistId: string) {
    if (!selected?.id) {
      console.warn("Cannot add to playlist: missing song id");
      return;
    }
    try {
      await addSongToPlaylist({
        variables: { playlistId, songId: selected.id },
      });
      // close menu and modal after adding
      setMenuOpen(false);
      setSelected(null); // close card
      // reset URL without causing reload
      window.history.pushState({}, "", `${import.meta.env.BASE_URL || "/"}`);
    } catch (e) {
      console.error(e);
    }
  }

  // Close song card on 'esc' for accessibility and keyboard control
  useEffect(() => {
    if (!selected) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Esc") {
        event.preventDefault();
        setMenuOpen(false);
        setSelected(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [selected]);

  // Keep focus inside the modal when it is open so background content is not reached via Tab.
  useEffect(() => {
    if (!selected) return;
    const node = modalRef.current;
    if (!node) return;

    const getFocusable = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden"));

    const focusables = getFocusable();
    (focusables[0] ?? node).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const currentFocusables = getFocusable();
      if (currentFocusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = currentFocusables[0];
      const last = currentFocusables[currentFocusables.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    node.addEventListener("keydown", handleKeyDown);
    return () => node.removeEventListener("keydown", handleKeyDown);
  }, [selected, menuOpen]);

  //
  return (
    <>
      {/* Render the children with the setSelected function */}
      {children(setSelected)}

      {/* modal only when a song is selected */}
      {selected && (
        <section
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 ml-0 mr-0"
          role="dialog"
          aria-modal="true"
          // use song title and artist for accessible label
          aria-label={`${selected.title} by ${selected.artist}`}
          // close the modal by clicking outside of it
          onClick={() => {
            setMenuOpen(false);
            setSelected(null);
          }}
        >
          {/* Modal content - SongCard */}
          <article
            className="w-96 h-auto"
            onClick={(e) => e.stopPropagation()}
            ref={modalRef}
            tabIndex={-1}
          >
            <SongCard
              title={selected.title}
              artist={selected.artist}
              album={selected.album}
              // convert duration to seconds if necessary
              duration={durationToSeconds(selected.duration)}
              coverUrl={selected.cover}
              isFavorited={selected.favourite}
              // favorites button: use optimistic response for instant UI feedback
              onFavoriteClick={() => {
                toggleFavourite({
                  variables: { id: selected.id },
                  optimisticResponse: {
                    toggleFavourite: {
                      __typename: "Song",
                      ...selected,
                      favourite: !selected.favourite,
                    },
                  },
                  // update selected song state on completion
                  onCompleted: (res) => {
                    if (res?.toggleFavourite) {
                      setSelected(res.toggleFavourite);
                    }
                  },
                });
              }}
              // click song card to close modal
              onClick={() => {
                setMenuOpen(false);
                setSelected(null);
              }}
            />

            {/* CreateButton opens a menu where one can choose a playlist */}
            <section className="relative flex justify-center -mt-8" aria-label="Add to playlist">
              <MainButton
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Add song to playlist"
                className="shrink-0 -mt-1"
                size="xs"
                tone="orange"
                variant="outlineFill"
                title="Add song to playlist"
                icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
              />
              {menuOpen && (
                <section
                  role="menu"
                  aria-label="Choose playlist"
                  className="absolute bottom-full mb-3 w-60 rounded-md border border-[#FF7C2B] bg-[#151819] shadow-xl z-10"
                >
                  {/* Menu items */}
                  <header className="px-3 py-1 text-m text-[#151819] bg-[#FF7C2B] cursor-default">
                    {selected.id ? "CHOOSE PLAYLIST" : "Select not linked to a song id"}
                  </header>

                  {/* List of playlists accessed through GET_PLAYLISTS */}
                  <ul className="max-h-35 overflow-y-auto">
                    {(playlistsData?.playlists ?? []).map((pl: { id: string; name: string }) => (
                      <li key={pl.id}>
                        <button
                          type="button"
                          // deactivate the button while adding or if no song is selected
                          disabled={adding || !selected.id}
                          onClick={() => handleAdd(pl.id)}
                          title={`Add song to ${pl.name}`}
                          className="w-full text-left px-3 py-1 text-[#FFF6DF] hover:bg-white/5 disabled:opacity-60 cursor-pointer"
                        >
                          {pl.name}
                        </button>
                      </li>
                    ))}

                    {/* handle no playlists case */}
                    {(!playlistsData?.playlists || playlistsData.playlists.length === 0) && (
                      <li className="px-3 py-1 text-[#FFF6DF]/60 italic">No playlists yet</li>
                    )}
                  </ul>
                </section>
              )}
            </section>
          </article>
        </section>
      )}
    </>
  );
}
