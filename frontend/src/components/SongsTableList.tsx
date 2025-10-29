import type { Song } from "../types/Song";

type Props = {
  songs?: Song[];
  loading?: boolean;
  error?: { message?: string } | null;
  onSelect?: (song: Song) => void;
  className?: string;
};

export default function SongsTableList({
  songs = [],
  loading,
  error,
  onSelect,
  className = "",
}: Props) {
  const errorMessage = error?.message;

  return (
    <div className={className}>
      {/* header */}
      <div className="mt-8 grid grid-cols-[minmax(12rem,1fr)_minmax(8rem,1fr)_minmax(10rem,1fr)_minmax(8rem,1fr)_6rem] items-end text-xl font-bold text-[#FF7C2B] tracking-wide border-b border-[#FC517C] pb-1">
        <span className="text-left">Title</span> 
        <span className="-ml-0.6">Artist</span>
        <span className="-ml-0.6 hidden md:block">Album</span>
        <span className="-ml-0.6 hidden md:block">Genre</span>
        <span className="text-right hidden md:block">Length</span>
      </div>

      {loading ? (
        <div className="mt-8 text-center text-[#FFF6DF]/70">Loading…</div>
      ) : errorMessage ? (
        <div className="mt-8 text-center text-red-400">Error: {errorMessage}</div>
      ) : songs.length === 0 ? (
        <div className="mt-10 text-center italic text-[#FFF6DF]/70">
          <div className="h-px w-full bg-[#FC517C] mb-8" />
          No songs found.
        </div>
      ) : (
        <ul className="mt-2">
          {songs.map((song) => (
            <li key={song.id}>
              <button
                type="button"
                onClick={() => onSelect?.(song)}
                className="grid w-full grid-cols-[minmax(12rem,1fr)_minmax(8rem,1fr)_minmax(10rem,1fr)_minmax(8rem,1fr)_6rem] items-center gap-4 py-3 text-left hover:bg-white/5 rounded-md transition"
              >
                <div className="flex items-center gap-5">
                  <img
                    src={song.cover}
                    alt=""
                    className="h-10 w-10 rounded-md object-cover bg-[#242424]"
                  />
                  <span className=" text-[#FFF6DF]">{song.title}</span>
                </div>
                <div className="text-[#FFF6DF]">{song.artist ?? "—"}</div>
                <div className="text-[#FFF6DF] hidden md:block">{song.album ?? "—"}</div>
                <div className="text-[#FFF6DF] hidden md:block">{song.genre ?? "—"}</div>
                <div className="text-[#FFF6DF] text-right hidden md:block">{song.duration || "0:00"}</div>
              </button>
              <div className="h-px w-full bg-[#FC517C]" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}