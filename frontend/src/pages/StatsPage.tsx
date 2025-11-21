import { useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import MainButton from "@/components/MainButton";
import { ListeningChart } from "@/components/ListeningChart";
import { TopSongCard } from "@/components/TopSongCard";
import { TopArtistsList } from "@/components/TopArtists";
import { useMonthlyStats } from "@/apollo/queries";

/**
 * StatsPage displays the user's listening statistics for the month.
 * It includes the top song, top artists, and a timeline of listening activity.
 *
 * Features:
 * - Top song display
 * - Top artists list
 * - Listening activity chart
 *
 * Accessibility:
 * - Aria-labels and titles for buttons
 *
 * @returns A React component that displays the user's monthly listening stats.
 */
export default function StatsPage() {
  // Fetch monthly stats using a custom hook
  const { topSong, topArtists, timeline, loading, error } = useMonthlyStats();

  // navigate function for routing to home page
  const navigate = useNavigate();

  // Function to navigate to home page
  const goHome = () => navigate("/");

  // Class names for the home button styling, used in the className tag for the MainButton component. Hidden on mobile screens, otherwise displayed in the top right corner
  const homeButtonClassName = [
    "items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
    "border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B]",
    "hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200",
    "focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer",
  ].join(" ");

  return (
    // The StatsPage component uses the ResponsiveLayout component to maintain consistent layout and styling across the application.
    <ResponsiveLayout className="min-h-screen bg-[#0f1617] text-[#FFF6DF] px-6 py-8 md:px-12">
      <aside className="fixed top-4 right-4 z-50 hidden lg:block" aria-label="Navigate home">
        {/*Button for navigating to homepage, uses the MainButton component and inserts the relevant function as parameter*/}
        <MainButton
          onClick={goHome}
          aria-label="Go back to homepage"
          title="Back to homepage"
          size="lg"
          sizeClassName="size-15"
          iconSizeOverride={30}
          variant="plain"
          tone="orange"
          className={homeButtonClassName}
          icon={(iconSize) => <Home size={iconSize} />}
        />
      </aside>

      {/*Title of page*/}
      <main aria-labelledby="stats-heading">
        <h1
          id="stats-heading"
          className="text-xl sm:text-3xl md:text-4xl font-extrabold leading-snug tracking-wide text-left mb-12 cursor-default"
        >
          STATISTICS
        </h1>

        {loading && <p className="text-center text-[#FFF6DF]/60 text-xl mb-10">Loading stats…</p>}
        {error && (
          //Error message in case of network failure or not able to load from database
          <div className="max-w-md mx-auto mb-10 p-2 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm font-sans text-center">
            Could not load stats from database
          </div>
        )}

        {/*Top song card*/}
        <section
          className="flex flex-col md:flex-row md:items-start md:justify-between gap-12 mb-16 max-w-6xl mx-auto w-full"
          aria-label="Top stats summaries"
        >
          <article className="flex-1">
            <h2 className="text-2xl mb-6 text-[#FFF6DF] cursor-default">Top song</h2>
            {topSong ? (
              <TopSongCard song={topSong} />
            ) : (
              <p className="text-[#FFF6DF]/60 italic cursor-default">
                Not enough listening data yet
              </p>
            )}
          </article>

          {/*Top song 3 artists cards*/}
          <article className="flex-1">
            <h2 className="text-2xl mb-6 text-[#FFF6DF] cursor-default">Top 3 artists</h2>
            {topArtists.length > 0 ? (
              <TopArtistsList artists={topArtists} />
            ) : (
              //Error message if there is no data to show
              <p className="text-[#FFF6DF]/60 italic cursor-default">
                Not enough listening data yet
              </p>
            )}
          </article>
        </section>

        <section
          className="max-w-6xl mx-auto w-full mb-24 hidden lg:block"
          aria-label="Listening timeline"
        >
          <h2 className="text-2xl mb-6 text-[#FFF6DF] cursor-default">Today's listening</h2>
          {timeline.length > 0 ? (
            <div className="w-full h-[400px]">
              <ListeningChart data={timeline} />
            </div>
          ) : (
            //Error message if there is no data to show
            <p className="text-[#FFF6DF]/60 italic cursor-default">No listening activity yet</p>
          )}
        </section>
      </main>
    </ResponsiveLayout>
  );
}
