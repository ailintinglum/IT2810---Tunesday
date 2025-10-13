import { useState, useEffect } from 'react';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  year?: number;
  plays?: number;
  liked?: boolean;
}

export interface SongInput {
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  year?: number;
  plays?: number;
  liked?: boolean;
}

export const useSongs = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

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
              songs(first: 50) {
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
      setError(err instanceof Error ? err : new Error('Failed to fetch songs'));
      setSongs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);
  
  return {
    songs,
    loading,
    error,
    refetch: fetchSongs,
  };
};

export const useSongsByGenre = (genre: string) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!genre) return;

    const fetchSongsByGenre = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:4000/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `
              query GetSongsByGenre($genre: String!) {
                songsByGenre(genre: $genre) {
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
              }
            `,
            variables: { genre }
          })
        });

        const result = await response.json();
        
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        
        setSongs(result.data?.songsByGenre || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch songs'));
        setSongs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSongsByGenre();
  }, [genre]);

  return {
    songs,
    loading,
    error,
  };
};

export const useSongsByArtist = (artist: string) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!artist) return;

    const fetchSongsByArtist = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:4000/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `
              query GetSongsByArtist($artist: String!) {
                songsByArtist(artist: $artist) {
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
              }
            `,
            variables: { artist }
          })
        });

        const result = await response.json();
        
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        
        setSongs(result.data?.songsByArtist || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch songs'));
        setSongs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSongsByArtist();
  }, [artist]);

  return {
    songs,
    loading,
    error,
  };
};

export const useAddSong = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const addSong = async (input: SongInput) => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            mutation AddSong($input: SongInput!) {
              addSong(input: $input) {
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
            }
          `,
          variables: { input }
        })
      });

      const result = await response.json();
      
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      
      setError(null);
      return result.data?.addSong;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to add song'));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addSong, loading, error };
};

export const useDeleteSong = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const deleteSong = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            mutation DeleteSong($id: ID!) {
              deleteSong(id: $id)
            }
          `,
          variables: { id }
        })
      });

      const result = await response.json();
      
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      
      setError(null);
      return result.data?.deleteSong;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete song'));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deleteSong, loading, error };
};