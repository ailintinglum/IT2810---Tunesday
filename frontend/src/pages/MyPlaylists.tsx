import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PlaylistCreateSection from "../components/PlaylistCreateSection";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import type { Playlist } from "@/types/Playlist";
import { GET_PLAYLISTS, CREATE_PLAYLIST } from "@/apollo/queries";
import { useMutation, useQuery } from "@apollo/client";
import CreateButton from "@/components/buttons/CreateButton";
import { HomeButton } from "@/components/buttons/HomeButton";

export default function MyPlaylists() {
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const { data, loading, error } = useQuery(GET_PLAYLISTS);
  const [createPlaylist] = useMutation(CREATE_PLAYLIST, {
    refetchQueries: [{ query: GET_PLAYLISTS }],
  });

  async function handleAddPlaylist(name: string) {
    await createPlaylist({ variables: { input: { name } } });
    setCreating(false);
  }

  const playlists: Playlist[] = data?.playlists ?? [];

  return (
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF] font-sans font-bold pb-20 md:pb-0">
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>
      <div className="w-full py-8 px-4">
        {/* Header med tittel og knapp side ved side */}
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-1xl sm:text-3xl md:text-3xl lg:text-3xl font-extrabold text-[#FFF6DF]">My Playlists</h1>
          {!creating && <CreateButton onClick={() => setCreating(true)} />}
        </div>

        <PlaylistCreateSection
          creating={creating}
          onAdd={handleAddPlaylist}
          onCancel={() => setCreating(false)}
        />

        {loading && <p className="text-[#FFF6DF]/70">Loading playlists...</p>}
        {error && <p className="text-red-400">Failed to load playlists</p>}

        <ul className="space-y-2 mt-6 w-full">
          {playlists.map((playlist) => (
            <li
              key={playlist.id}
              className="flex items-center gap-3 p-3 rounded bg-[#232628] hover:bg-[#2E3335] cursor-pointer transition w-full"
              onClick={() => navigate(`/playlist/custom/${encodeURIComponent(playlist.name)}`)}
            >
              {playlist.songs?.[0]?.cover ? (
                <img
                  src={playlist.songs[0].cover}
                  alt={`${playlist.name} cover`}
                  className="w-10 h-10 rounded object-cover"
                />
              ) : (
                <div className="w-10 h-10 bg-[#444] rounded flex items-center justify-center text-xl text-[#FFF6DF] font-bold">
                  {playlist.name[0]?.toUpperCase()}
                </div>
              )}
              <span className="text-lg text-[#FFF6DF] font-semibold">{playlist.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </ResponsiveLayout>
  );
}