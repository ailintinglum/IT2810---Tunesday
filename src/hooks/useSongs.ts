import { useQuery, useMutation } from '@apollo/client/react';
import { GET_SONGS, GET_SONGS_BY_GENRE, GET_SONGS_BY_ARTIST, ADD_SONG, DELETE_SONG } from '../apollo/queries';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
}

export interface SongInput {
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
}

export const useSongs = () => {
  const { data, loading, error, refetch } = useQuery(GET_SONGS);
  
  return {
    songs: data?.songs || [],
    loading,
    error,
    refetch,
  };
};

export const useSongsByGenre = (genre: string) => {
  const { data, loading, error } = useQuery(GET_SONGS_BY_GENRE, {
    variables: { genre },
    skip: !genre,
  });

  return {
    songs: data?.songsByGenre || [],
    loading,
    error,
  };
};

export const useSongsByArtist = (artist: string) => {
  const { data, loading, error } = useQuery(GET_SONGS_BY_ARTIST, {
    variables: { artist },
    skip: !artist,
  });

  return {
    songs: data?.songsByArtist || [],
    loading,
    error,
  };
};

export const useAddSong = () => {
  const [addSongMutation, { loading, error }] = useMutation(ADD_SONG, {
    refetchQueries: [GET_SONGS],
  });

  const addSong = (input: SongInput) => {
    return addSongMutation({ variables: { input } });
  };

  return { addSong, loading, error };
};

export const useDeleteSong = () => {
  const [deleteSongMutation, { loading, error }] = useMutation(DELETE_SONG, {
    refetchQueries: [GET_SONGS],
  });

  const deleteSong = (id: string) => {
    return deleteSongMutation({ variables: { id } });
  };

  return { deleteSong, loading, error };
};