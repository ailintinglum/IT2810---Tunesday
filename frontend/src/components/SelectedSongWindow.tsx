import type { Song } from "../types/Song";
import { useState, useRef, useEffect, type ReactNode } from "react";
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

export default function SelectedSongWindow({ children, onPlay, playing, onTogglePlay, activeSongId }: ManagerProps) {
  const [selected, setSelected] = useState<Song | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLikedFeedback, setShowLikedFeedback] = useState(false);
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  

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

  // If the modal is opened via a direct user click (e.g. homepage song click)
  // and no parent onPlay / global player is provided, attempt to autoplay the
  // selected song immediately (user gesture). This makes clicking a song on
  // the homepage start playback without an extra Play press.
  useEffect(() => {
    let cancelled = false;
    async function tryAutoPlay() {
      if (!selected) return;

      // If remote control is present or parent provides onPlay, don't auto-play here
      if (hasRemoteControl || typeof onPlay === "function") return;

      // Try local ephemeral playback
      setLocalError(null);
      if (!selected.audioUrl) {
        setLocalError("This song is not available to play");
        return;
      }

      try {
        const a = new Audio(selected.audioUrl);
        audioRef.current = a;
        await a.play();
        if (cancelled) {
          a.pause();
          return;
        }
        setIsPlaying(true);
      } catch (err) {
        setLocalError("This song is not available to play");
        setIsPlaying(false);
      }
    }

    tryAutoPlay();

    return () => {
      cancelled = true;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setIsPlaying(false);
    };
    // we intentionally include onPlay/hasRemoteControl to avoid auto-playing when parent control exists
  }, [selected, hasRemoteControl, onPlay]);

  // Debugging: log remote player state and selection to help trace why UI may not update
  // Remove or guard these logs in production.
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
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

  return (
    <>
      {children(setSelected)}

      {selected && (
        <div
          className="fixed inset-0 z-[9999] bg-black/60 p-6 ml-0 mr-0 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} by ${selected.artist}`}
          onClick={() => {
            setMenuOpen(false);
            setSelected(null);
          }}
        >
          <div className="min-h-full flex items-center justify-center py-12">
            <div className="w-96 md:w-96 h-auto relative" onClick={(e) => e.stopPropagation()}>
              <SongCard
                title={selected.title}
                artist={selected.artist}
                album={selected.album}
                duration={durationToSeconds(selected.duration)}
                coverUrl={selected.cover}
                isFavorited={selected.favourite}
                onFavoriteClick={() => {
                  if (!selected.favourite) {
                    setShowLikedFeedback(true);
                    setTimeout(() => setShowLikedFeedback(false), 2000);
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
                    onCompleted: (res) => {
                      if (res?.toggleFavourite) setSelected(res.toggleFavourite);
                    },
                  });
                }}
                onClick={() => {
                  setMenuOpen(false);
                  setSelected(null);
                }}
              />

              {showLikedFeedback && (
                <div className="absolute top-3 -right-16 text-[#FC517C] px-2 py-1 rounded-md text-xl font-semibold shadow-lg animate-fade-in z-10 tracking-wide">
                  LIKED
                </div>
              )}

              <div className="absolute left-1/2 bottom-21 transform -translate-x-1/2 z-50">
                <span
                  aria-hidden
                  className="block w-12 h-12 rounded-full bg-[#151819] shadow-lg absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 pointer-events-none"
                  title="Play"
                />

                <MainButton
                  onClick={async () => {
                    if (import.meta.env.DEV) {
                      // eslint-disable-next-line no-console
                      console.debug("SelectedSongWindow: play button clicked", {
                        selectedId: selected?.id,
                        hasRemoteControl,
                        isPlaying,
                        playing,
                        activeSongId,
                        isActiveRemote,
                      });
                    }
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
                    try {
                      if (!isPlaying) {
                        setLocalError(null);
                        if (selected.audioUrl) {
                          const a = new Audio(selected.audioUrl);
                          audioRef.current = a;
                          try {
                            await a.play();
                            setIsPlaying(true);
                            setLocalError(null);
                          } catch (err) {
                            // couldn't play -> show transient error
                            setLocalError("This song is not available to play");
                            setIsPlaying(false);
                          }
                        } else {
                          // no audio url -> show transient error
                          setLocalError("This song is not available to play");
                        }
                      } else {
                        if (audioRef.current) {
                          audioRef.current.pause();
                          audioRef.current = null;
                        }
                        setIsPlaying(false);
                      }
                    } catch {}
                  }}
                  aria-label={propsShowingPlaying ? "Pause song" : "Play song"}
                  size="sm"
                  sizeClassName="h-12 w-12"
                  iconSizeOverride={18}
                  tone="pink"
                  variant="outlineFill"
                  className="relative z-50"
                  icon={(iconSize) => (propsShowingPlaying ? <Pause size={iconSize} strokeWidth={2.2} /> : <Play size={iconSize} strokeWidth={2.2} />)}
                />
              </div>

                {/* Local error overlay placed on top of the cover image; stronger opacity per request */}
                {localError && (
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-64 rounded-md bg-red-900/90 border border-red-500/90 text-white px-3 py-2 text-sm shadow-lg">
                    <div className="flex items-center justify-center">
                      <span className="font-sans font-bold">{localError}</span>
                    </div>
                  </div>
                )}

              <div className="relative flex justify-center -mt-8">
                <MainButton
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Add to playlist"
                  className="shrink-0"
                  size="xs"
                  tone="orange"
                  variant="outlineFill"
                  icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
                />

                {showAddedFeedback && (
                  <div className="absolute bottom-8 text-[#FF7C2B] px-2 py-1 rounded-md text-xl font-semibold shadow-lg animate-fade-in z-10 tracking-wide">
                    ADDED
                  </div>
                )}

                {menuOpen && (
                  <div role="menu" aria-label="Choose playlist" className="absolute bottom-full mb-3 w-60 rounded-md border border-[#FF7C2B] shadow-xl z-1000">
                    <div className="px-3 py-1 text-m text-[#151819] bg-[#FF7C2B] cursor-default">
                      {selected.id ? "CHOOSE PLAYLIST" : "Select not linked to a song id"}
                    </div>

                    <ul className="max-h-35 overflow-y-auto">
                      {(playlistsData?.playlists ?? []).map((pl: { id: string; name: string }) => (
                        <li key={pl.id}>
                          <button
                            type="button"
                            disabled={adding || !selected.id}
                            onClick={() => handleAdd(pl.id)}
                            className="w-full text-left px-3 py-1 text-[#FFF6DF] hover:bg-white/5 disabled:opacity-60"
                          >
                            {pl.name}
                          </button>
                        </li>
                      ))}

                      {(!playlistsData?.playlists || playlistsData.playlists.length === 0) && (
                        <li className="px-3 py-1 text-[#FFF6DF]/60 italic">No playlists yet</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

