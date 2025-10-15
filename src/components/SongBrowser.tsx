import { useState, useEffect } from "react";
import { useSongGrouping, type FilterType } from "@/hooks/useSongGrouping";
import SongList from "@/components/SongList";
import FilterButton from "@/components/FilterButton";

type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  genre: string;
  cover: string;
  year?: number;
  plays?: number;
  liked?: boolean;
};

interface SongBrowserProps {
  onSelect?: (song: Song) => void;
  className?: string;
}

{/* render song groups by either genre or artist with the filter button to switch*/ }
export default function SongBrowser({ onSelect, className = "" }: SongBrowserProps) {
  const [filterType, setFilterType] = useState<FilterType>("genre");
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Fetch songs from GraphQL API using simple fetch
  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:4000/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `
              query GetSongs {
                songs(first: 50, sort: { field: TITLE, order: ASC }) {
                  songs {
                    id
                    title
                    artist
                    album
                    duration
                    genre
                    cover
                    year
                    plays
                    liked
                  }
                  totalCount
                }
              }
            `
          })
        });

        const result = await response.json();
        
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        
        setSongs(result.data?.songs?.songs || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch songs');
        setSongs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  function toggleFilter() {
    setFilterType(p => (p === "genre" ? "artist" : "genre"));
  }

  const groupedSongs = useSongGrouping(filterType, songs);

  if (loading) {
    return (
      <div className={["flex flex-col items-center justify-center w-full text-center p-8", className].join(" ")}>
        <div className="text-[#FFF6DF] text-lg">Loading music...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={["flex flex-col items-center justify-center w-full text-center p-8", className].join(" ")}>
        <div className="text-red-400 text-lg">Error loading songs</div>
        <div className="text-gray-400 text-sm mt-2">{error}</div>
      </div>
    );
  }

  return (
    <div className={["flex flex-col items-start w-full text-left", className].join(" ")}>
      <div className="self-end mt-3 mb-6">
        <FilterButton
          onToggle={toggleFilter}
          nextFilter={filterType === "genre" ? "Artist" : "Genre"} //label showing what the next mode will be
          currentFilter={filterType}
        />
      </div>

      {/* Render one SongList per grouping bucket */}
      {Object.entries(groupedSongs).map(([category, categorySongs]) => (
        <SongList
          key={category}
          songs={categorySongs}
          category={category}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}