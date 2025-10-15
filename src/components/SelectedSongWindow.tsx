import { useState, type ReactNode } from "react";
import SongCard from "./SongCard";
import CreateButton from "./CreateButton";
import { gql, useMutation, useQuery } from "@apollo/client";
import type { Reference } from "@apollo/client";

type Song = {
  id?: string;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  cover: string;
};

type ManagerProps = {
  children: (onSelect: (song: Song) => void) => ReactNode;
};

function durationToSeconds(d?: string) {
  if (!d) return undefined;
  const parts = d.split(":").map(Number);
  if (parts.length === 2 && parts.every(Number.isFinite)) {
    return parts[0] * 60 + parts[1];
  }
  return undefined;
}

// GraphQL documents local to this component
const GET_PLAYLISTS = gql`
  query GetPlaylistsForAdd {
    playlists {
      id
      name
    }
  }
`;

const ADD_SONG_TO_PLAYLIST = gql`
  mutation AddSongToPlaylist($playlistId: ID!, $songId: ID!) {
    addSongToPlaylist(playlistId: $playlistId, songId: $songId) {
      id
      name
      songIds
      createdAt
    }
  }
`;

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
              durationSec={durationToSeconds(selected.duration)}
              coverUrl={selected.cover}
              onClick={() => {
                setMenuOpen(false);
                setSelected(null);
              }}
            />
          </div>
          <div
            className="absolute bottom-20 left-1/2 -translate-x-1/2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <CreateButton onClick={() => setMenuOpen((v) => !v)} />
              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Choose playlist"
                  className="absolute left-full top-1/2 -translate-y-1/2 ml-3 w-60 rounded-md border border-[#FF7C2B] bg-[#151819] shadow-xl z-10"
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
