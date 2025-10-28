import ResponsiveLayout from "@/components/ResponsiveLayout";
import { HomeButton } from "@/components/HomeButton";
import { ListeningChart } from "@/components/ListeningChart";
import { TopSongCard } from "@/components/TopSongCard";
import { TopArtistsList } from "@/components/TopArtists";
import { useMonthlyStats } from "@/apollo/queries";

export default function StatsPage() {
  const { topSong, topArtists, timeline, loading, error } = useMonthlyStats();

  return (
    <ResponsiveLayout className="min-h-screen bg-[#0f1617] text-[#FFF6DF] px-6 py-8 md:px-12">
      <div className="fixed top-4 right-4 z-50">
        <HomeButton />
      </div>
      
      <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold leading-none tracking-tight text-left mb-12">
        STATS OF THE MONTH
      </h1>

      {loading && <div className="text-center text-[#FFF6DF]/60 text-xl mb-10">Loading stats…</div>}
      {error && (
        <div className="text-center text-red-400 text-xl mb-10 font-mono">Could not load stats</div>
      )}

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-12 mb-16 max-w-6xl mx-auto w-full">
        <div className="flex-1">
          <h2 className="text-2xl font-bold mb-6 text-[#FFF6DF]">Top song</h2>
          {topSong ? (
            <TopSongCard song={topSong} />
          ) : (
            <div className="text-[#FFF6DF]/60 italic">Not enough listening data yet</div>
          )}
        </div>

        <div className="flex-1">
          <h2 className="text-2xl font-bold mb-6 text-[#FFF6DF]">Top 3 artists</h2>
          {topArtists.length > 0 ? (
            <TopArtistsList artists={topArtists} />
          ) : (
            <div className="text-[#FFF6DF]/60 italic">Not enough listening data yet</div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto w-full mb-24">
        <h2 className="text-2xl font-bold mb-6 text-[#FFF6DF]">This month's listening</h2>
        {timeline.length > 0 ? (
          <div className="w-full h-[400px]">
            <ListeningChart data={timeline} />
          </div>
        ) : (
          <div className="text-[#FFF6DF]/60 italic">No listening activity yet</div>
        )}
      </div>
    </ResponsiveLayout>
  );
}
