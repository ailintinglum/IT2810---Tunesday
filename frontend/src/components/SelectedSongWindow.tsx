import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import SongCard from "./SongCard";
import MainButton from "./MainButton";
import { useMutation, useQuery } from "@apollo/client";
import type { Reference } from "@apollo/client";
import { GET_PLAYLISTS, ADD_SONG_TO_PLAYLIST, TOGGLE_FAVOURITE } from "../apollo/queries";
import type { Song } from "../types/Song";

type ManagerProps = {
  children: (onSelect: (song: Song) => void) => ReactNode;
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

export default function SelectedSongWindow({ children }: ManagerProps) {
  const [selected, setSelected] = useState<Song | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: playlistsData } = useQuery(GET_PLAYLISTS, {
    fetchPolicy: "cache-and-network",
  });

  const [addSongToPlaylist, { loading: adding }] = useMutation(ADD_SONG_TO_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
    // Ensure UI reflects the change even before a new query runs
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
    if (!selected?.id) {
      console.warn("Cannot add to playlist: missing song id");
      return;
    }
    try {
      await addSongToPlaylist({
        variables: { playlistId, songId: selected.id },
      });
      setMenuOpen(false);
      setSelected(null); // close card
      window.history.pushState({}, "", `${import.meta.env.BASE_URL || "/"}`);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <>
      {children(setSelected)}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 ml-0 mr-0"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} by ${selected.artist}`}
          onClick={() => {
            setMenuOpen(false);
            setSelected(null);
          }}
        >
          <div className="w-96 h-auto" onClick={(e) => e.stopPropagation()}>
            <SongCard
              title={selected.title}
              artist={selected.artist}
              album={selected.album}
              duration={durationToSeconds(selected.duration)}
              coverUrl={selected.cover}
              isFavorited={selected.favourite}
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
                  onCompleted: (res) => {
                    if (res?.toggleFavourite) {
                      setSelected(res.toggleFavourite);
                    }
                  },
                });
              }}
              onClick={() => {
                setMenuOpen(false);
                setSelected(null);
              }}
            />
            <div className="relative flex justify-center -mt-8">
              <MainButton
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Create playlist"
                className="shrink-0 -mt-1"
                size="xs"
                tone="orange"
                variant="outlineFill"
                icon={(iconSize) => <Plus size={iconSize} strokeWidth={2.2} />}
              />
              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Choose playlist"
                  className="absolute bottom-full mb-3 w-60 rounded-md border border-[#FF7C2B] bg-[#151819] shadow-xl z-10"
                >
                  <div className="px-3 py-1 text-m text-[#151819] bg-[#FF7C2B]">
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
      )}
    </>
  );
}
