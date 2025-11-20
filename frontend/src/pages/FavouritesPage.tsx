import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Home } from "lucide-react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_FAVOURITES, TOGGLE_FAVOURITE } from "@/apollo/queries";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import MainButton from "@/components/MainButton";
import SelectedSongWindow from "@/components/SelectedSongWindow";
import SongsTableList from "@/components/SongsTableList";
import type { Song } from "@/types/Song";

/**
 * FavouritesPage is the page that shows all the users favourited songs by using the SongTableList component.
 * It uses the query GET_FAVOURITES to get the data from the backend.
 *
 * Features
 * - Displays a list of favourited songs
 *
 * Accessibility
 * - Aria-labels and titles for buttons
 *
 * @returns A React component that displays the user's favourite songs.
 */
export default function FavouritesPage() {
  // navigate function for routing to home page
  const navigate = useNavigate();
  
  // Error state for unfavorite operations
  const [unfavoriteError, setUnfavoriteError] = useState<string | null>(null);

  // Function to navigate to home page
  const goHome = () => navigate("/");

  // Class names for the home button styling, used in the className tag for the MainButton component. Hidden on mobile screens, otherwise displayed in the top right corner
  const homeButtonClassName = [
    "items-center justify-center bg-[#1a1b1e] hover:bg-[#2a2b2e]",
    "border border-[#121415] hover:border-[#FC517C] text-[#FF7C2B] hover:text-[#FF7C2B]",
    "hover:scale-105 hover:shadow-lg hover:shadow-[#FF7C2B]/20 transition-all duration-200",
    "focus:ring-0 focus-visible:ring-[#FC517C]/20 cursor-pointer",
  ].join(" ");

  // Fetch favourite songs from the server
  const { data, loading, error } = useQuery(GET_FAVOURITES, {
    fetchPolicy: "cache-and-network",
  });

  // toggling favourite status
  const [toggleFavourite] = useMutation(TOGGLE_FAVOURITE, {
    refetchQueries: [{ query: GET_FAVOURITES }],
  });

  // Handler for unfavoriting a song
  const handleUnfavorite = async (song: Song) => {
    try {
      setUnfavoriteError(null);
      await toggleFavourite({ variables: { id: song.id } });
    } catch (error) {
      console.error("Error unfavoriting song:", error);
      setUnfavoriteError("Failed to unfavorite song");
    }
  };

  // Extract favourite songs from the query data
  const favouriteSongs: Song[] = data?.favouriteSongs ?? [];

  return (
    //FavouritesPage imports the ResponsiveLayout component to get the same Layout as the rest of the pages.
    //A styled MainButton is also rendered to give the user a way to navigate back to the home page,
    //just like all other pages except the homepage (App.tsx) have.
    <ResponsiveLayout className="min-h-screen bg-[#121415] text-[#FFF6DF]">
      <aside className="fixed top-4 right-4 z-50 hidden lg:block" aria-label="Navigate home">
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

      <main
        className="mx-auto w-full max-w-7xl px-3 py-2 md:px-12 md:py-8"
        aria-labelledby="favourites-heading"
      >

        <h1 //title of the page
          id="favourites-heading"
          className="leading-none font-extrabold tracking-wide text-1xl sm:text-3xl md:text-3xl lg:text-3xl md:pb-8"
        >
          FAVOURITES
        </h1>

        {/*Displayes the favourited songs with the reusable SongTableList component*/}
        <SelectedSongWindow>
          {(onSelect) => (
            <SongsTableList
              songs={favouriteSongs}
              loading={loading}
              error={error}
              onSelect={onSelect}
              className="mt-6 [&_span:nth-child(2)]:pl-0 [&_span:nth-child(3)]:pl-4 [&_span:nth-child(4)]:pl-7 [&_span:nth-child(5)]:pl-10"
              emptyStateMessage="You haven't added any favourite songs yet."
              showRemoveButton={true}
              onRemoveSong={handleUnfavorite}
              removeButtonIcon="heart"
              removeButtonLabel="Unfavorite"
            />
          )}
        </SelectedSongWindow>
        
        {/*Design for the error box when not able to unfavourite a song*/}
        {unfavoriteError && (
          <div className="mt-6 p-2 bg-red-900/20 border border-red-500/30 rounded text-red-400 text-sm font-sans text-center">
            {unfavoriteError}
          </div>
        )}

      </main>
    </ResponsiveLayout>
  );
}
