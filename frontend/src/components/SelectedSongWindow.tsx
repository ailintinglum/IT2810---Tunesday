import type { Song } from "../types/Song";
import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { Plus, Play, Pause } from "lucide-react";
import SongCard from "./SongCard";
import MainButton from "./MainButton";
import { useMutation, useQuery } from "@apollo/client";
import type { Reference } from "@apollo/client";
import { GET_PLAYLISTS, ADD_SONG_TO_PLAYLIST, TOGGLE_FAVOURITE } from "../apollo/queries";

/**
 * Props for SelectedSongWindow component
 */
type ManagerProps = {
  children: (onSelect: (song: Song) => void) => ReactNode;
  // Optional handler to play a single song. When provided, the Play button
  // in the selected-song modal will invoke this with the selected song.
  onPlay?: (song: Song) => void;
  // Optional: global player state and controls. When provided, the modal will
  // reflect and control the shared player instead of using local ephemeral audio.
  playing?: boolean;
  onTogglePlay?: () => void;
  activeSongId?: string | null;
};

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

export default function SelectedSongWindow({
  children,
  onPlay,
  playing,
  onTogglePlay,
  activeSongId,
}: ManagerProps) {
  const [selected, setSelected] = useState<Song | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const modalRef = useRef<HTMLElement | null>(null);
  const [showLikedFeedback, setShowLikedFeedback] = useState(false);
  const [showRemovedFeedback, setShowRemovedFeedback] = useState(false);
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const unavailableMessage = "This song is not available to play";

  const stopLocalPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const playLocalAudio = useCallback(
    async ({ silentFailure = false }: { silentFailure?: boolean } = {}) => {
      if (!selected) return false;

      if (!selected.audioUrl) {
        if (!silentFailure) setLocalError(unavailableMessage);
        return false;
      }

      stopLocalPlayback();
      setLocalError(null);

      const element = new Audio(selected.audioUrl);
      audioRef.current = element;

      try {
        await element.play();

        if (audioRef.current !== element) {
          element.pause();
          return false;
        }

        setIsPlaying(true);
        return true;
      } catch (err) {
        audioRef.current = null;
        setIsPlaying(false);

        if (silentFailure) {
          if (import.meta.env.DEV) {
            console.debug("SelectedSongWindow: local play failed (silenced)", err);
          }
        } else {
          setLocalError(unavailableMessage);
        }
        return false;
      }
    },
    [selected, stopLocalPlayback, unavailableMessage],
  );

  // Clear transient local error after a short timeout so it only appears briefly
  // (mirrors user's desire for a short mid-card notification)
  useEffect(() => {
    if (!localError) return;
    const t = setTimeout(() => setLocalError(null), 1400);
    return () => clearTimeout(t);
  }, [localError]);

  // Remote control flags
  const hasRemoteControl = typeof onTogglePlay === "function" && typeof playing !== "undefined";
  const isActiveRemote = Boolean(activeSongId && selected && activeSongId === selected.id);
  const propsShowingPlaying = hasRemoteControl ? Boolean(playing && isActiveRemote) : isPlaying;

  useEffect(() => {
    return () => {
      stopLocalPlayback();
    };
  }, [selected, stopLocalPlayback]);

  // Debugging: log remote player state and selection to help trace why UI may not update
  // Remove or guard these logs in production.
  if (import.meta.env.DEV) {
    console.debug("SelectedSongWindow debug:", {
      selectedId: selected?.id,
      activeSongId,
      hasRemoteControl,
      playing,
      isActiveRemote,
      propsShowingPlaying,
    });
  }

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
    update(cache, { data }) {
      const updated = data?.addSongToPlaylist;
      if (!updated?.id || !updated?.songIds) return;

      cache.modify({
        id: cache.identify({ __typename: "Playlist", id: updated.id }),
        fields: {
          songIds(existing: string[] | Reference = []) {
            const current = Array.isArray(existing) ? existing : [];
            const set = new Set(current);
            updated.songIds.forEach((s: string) => set.add(s));
            return Array.from(set);
          },
        },
      });
    },
  });

  const [toggleFavourite] = useMutation(TOGGLE_FAVOURITE);

  async function handleAdd(playlistId: string) {
    if (!selected?.id) return;
    try {
      await addSongToPlaylist({ variables: { playlistId, songId: selected.id } });
      setShowAddedFeedback(true);
      setMenuOpen(false);
      setTimeout(() => {
        setShowAddedFeedback(false);
        setSelected(null);
        window.history.pushState({}, "", `${import.meta.env.BASE_URL || "/"}`);
      }, 1200);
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

  return (
    <>
      {children(setSelected)}

      {selected && (
        <section
          className="fixed inset-0 z-[9999] bg-black/60 p-6 ml-0 mr-0 overflow-y-auto flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} by ${selected.artist}`}
          onClick={() => {
            setMenuOpen(false);
            setSelected(null);
          }}
        >
          {/* Modal content - SongCard */}
          <article
            className="w-full max-w-[24rem] flex items-center justify-center py-8 relative"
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
              coverSize="compact"
              isFavorited={selected.favourite}
              // favorites button: use optimistic response for instant UI feedback
              onFavoriteClick={() => {
                if (!selected.favourite) {
                  setShowLikedFeedback(true);
                  setTimeout(() => setShowLikedFeedback(false), 1000);
                } else {
                  setShowRemovedFeedback(true);
                  setTimeout(() => setShowRemovedFeedback(false), 1000);
                }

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
              actionSlotClassName="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10"
              footerSlot={
                <div
                  className="relative flex flex-col items-center gap-2"
                  aria-label="Add to playlist"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MainButton
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label="Add song to playlist"
                    className="shrink-0"
                    size="xs"
                    tone="orange"
                    variant="outlineFill"
                    title="Add song to playlist"
                    icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
                  />

                  {showAddedFeedback && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full text-[#FF7C2B] px-2 py-1 rounded-md text-sm font-semibold shadow-lg animate-fade-in z-20 tracking-wide bg-[#151819] ">
                      ADDED
                    </div>
                  )}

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

                      <ul className="max-h-35 overflow-y-auto">
                        {(playlistsData?.playlists ?? []).map(
                          (pl: { id: string; name: string }) => (
                            <li key={pl.id}>
                              <button
                                type="button"
                                disabled={adding || !selected.id}
                                onClick={() => handleAdd(pl.id)}
                                title={`Add song to ${pl.name}`}
                                className="w-full text-left px-3 py-1 text-[#FFF6DF] hover:bg-white/5 disabled:opacity-60 cursor-pointer"
                              >
                                {pl.name}
                              </button>
                            </li>
                          ),
                        )}

                        {/* handle no playlists case */}
                        {(!playlistsData?.playlists || playlistsData.playlists.length === 0) && (
                          <li className="px-3 py-1 text-[#FFF6DF]/60 italic">No playlists yet</li>
                        )}
                      </ul>
                    </section>
                  )}
                </div>
              }
              actionSlot={
                <div
                  className="relative flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span
                    aria-hidden
                    className="block w-12 h-12 rounded-full bg-[#151819] shadow-lg absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    title="Play"
                  />

                  <MainButton
                    className="relative z-10"
                    onClick={async () => {
                      if (!selected) return;

                      // If a global player is available, prefer controlling it
                      if (hasRemoteControl) {
                        if (isActiveRemote && playing) {
                          onTogglePlay?.();
                        } else if (onPlay) {
                          onPlay(selected);
                        }
                        return;
                      }

                      // Otherwise, if parent onPlay exists, use it optimistically
                      if (onPlay) {
                        if (!isPlaying) {
                          onPlay(selected);
                          setIsPlaying(true);
                        } else {
                          setIsPlaying(false);
                        }
                        return;
                      }

                      // Local fallback: ephemeral audio
                      if (!isPlaying) {
                        await playLocalAudio();
                      } else {
                        stopLocalPlayback();
                      }
                    }}
                    aria-label={propsShowingPlaying ? "Pause song" : "Play song"}
                    size="sm"
                    sizeClassName="h-12 w-12"
                    iconSizeOverride={24}
                    tone="pink"
                    variant="outlineFill"
                    icon={(iconSize) =>
                      propsShowingPlaying ? (
                        <Pause size={iconSize} strokeWidth={2.2} />
                      ) : (
                        <Play size={iconSize} strokeWidth={2.2} />
                      )
                    }
                  />
                </div>
              }
            />

            {showLikedFeedback && (
              <div className="absolute top-4 right-0 md:top-10 md:-right-16 text-[#FC517C] px-2 py-1 rounded-md text-xl font-semibold shadow-lg animate-fade-in z-10 tracking-wide">
                LIKED
              </div>
            )}
            {showRemovedFeedback && (
              <div className="absolute top-4 -right-3 md:top-10 md:-right-22 text-[#FC517C] px-2 py-1 rounded-md text-xl font-semibold shadow-lg animate-fade-in z-10 tracking-wide">
                UNLIKED
              </div>
            )}

            {/* Local error overlay placed on top of the cover image; stronger opacity per request */}
            {localError && (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-64 rounded-md bg-red-900/90 border border-red-500/90 text-white px-3 py-2 text-sm shadow-lg">
                <div className="flex items-center justify-center">
                  <span className="font-sans font-bold">{localError}</span>
                </div>
              </div>
            )}
          </article>
        </section>
      )}
    </>
  );
}
