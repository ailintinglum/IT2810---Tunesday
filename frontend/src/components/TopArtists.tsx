interface ArtistStat {
  artist: string;
  cover?: string | null;
}

interface TopArtistsListProps {
  artists: ArtistStat[];
}

export function TopArtistsList({ artists }: TopArtistsListProps) {
  return (
    <div className="flex flex-row flex-wrap gap-14 ml-3">
      {artists.map((artistStat, idx) => (
        <div key={idx} className="flex flex-col items-center w-[90px]">
          <div className="h-30 w-30 rounded-md overflow-hidden bg-neutral-700 shadow-lg mb-3 flex items-center justify-center">
            {artistStat.cover ? (
              <img
                src={artistStat.cover}
                alt={artistStat.artist}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-[10px] text-[#FFF6DF]/40 text-center px-1 leading-tight">
                no cover
              </span>
            )}
          </div>
          <div className="text-[#d8d1c1] font-sans font-bold text-base text-center leading-tight">
            {artistStat.artist}
          </div>
        </div>
      ))}
    </div>
  );
}
