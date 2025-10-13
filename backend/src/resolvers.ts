import { Collection, ObjectId, Db } from "mongodb";

export interface Song {
  _id?: ObjectId;
  id?: string;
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

export interface Context {
  songsCollection: Collection<Song>;
  db: Db;
}

export const resolvers = {
  Query: {
    // Enhanced paginated songs query with filtering and sorting
    songs: async (
      _: any, 
      { first = 20, offset = 0, filter, sort }: {
        first?: number;
        offset?: number;
        filter?: {
          search?: string;
          genre?: string;
          artist?: string;
          year?: number;
          liked?: boolean;
        };
        sort?: {
          field: 'TITLE' | 'ARTIST' | 'ALBUM' | 'GENRE' | 'YEAR' | 'PLAYS';
          order: 'ASC' | 'DESC';
        };
      }, 
      { songsCollection }: Context
    ) => {
      try {
        // Build MongoDB query
        const query: any = {};
        
        if (filter) {
          if (filter.search) {
            query.$text = { $search: filter.search };
          }
          if (filter.genre) {
            query.genre = filter.genre;
          }
          if (filter.artist) {
            query.artist = new RegExp(filter.artist, 'i');
          }
          if (filter.year) {
            query.year = filter.year;
          }
          if (filter.liked !== undefined) {
            query.liked = filter.liked;
          }
        }

        // Build sort object
        const sortObj: any = {};
        if (sort) {
          const fieldMap = {
            TITLE: 'title',
            ARTIST: 'artist',
            ALBUM: 'album',
            GENRE: 'genre',
            YEAR: 'year',
            PLAYS: 'plays'
          };
          const field = fieldMap[sort.field] || 'title';
          sortObj[field] = sort.order === 'DESC' ? -1 : 1;
        } else {
          sortObj.title = 1; // Default sort by title ascending
        }

        // Execute queries
        const [songs, totalCount] = await Promise.all([
          songsCollection
            .find(query)
            .sort(sortObj)
            .skip(offset)
            .limit(first)
            .toArray(),
          songsCollection.countDocuments(query)
        ]);

        return {
          songs: songs.map(song => ({
            ...song,
            id: song._id?.toString(),
          })),
          totalCount,
          hasNextPage: offset + first < totalCount,
          hasPreviousPage: offset > 0
        };
      } catch (error) {
        console.error('Error fetching songs:', error);
        throw new Error('Failed to fetch songs');
      }
    },

    song: async (_: any, { id }: { id: string }, { songsCollection }: Context): Promise<Song | null> => {
      try {
        const song = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!song) return null;
        return {
          ...song,
          id: song._id?.toString(),
        };
      } catch (error) {
        console.error('Error fetching song:', error);
        return null;
      }
    },

    songsByGenre: async (_: any, { genre }: { genre: string }, { songsCollection }: Context): Promise<Song[]> => {
      try {
        const songs = await songsCollection.find({ genre }).toArray();
        return songs.map(song => ({
          ...song,
          id: song._id?.toString(),
        }));
      } catch (error) {
        console.error('Error fetching songs by genre:', error);
        throw new Error('Failed to fetch songs by genre');
      }
    },

    songsByArtist: async (_: any, { artist }: { artist: string }, { songsCollection }: Context): Promise<Song[]> => {
      try {
        const songs = await songsCollection.find({ artist: new RegExp(artist, 'i') }).toArray();
        return songs.map(song => ({
          ...song,
          id: song._id?.toString(),
        }));
      } catch (error) {
        console.error('Error fetching songs by artist:', error);
        throw new Error('Failed to fetch songs by artist');
      }
    },

    // Analytics queries
    genres: async (_: any, __: any, { songsCollection }: Context): Promise<string[]> => {
      try {
        const genres = await songsCollection.distinct('genre');
        return genres.sort();
      } catch (error) {
        console.error('Error fetching genres:', error);
        throw new Error('Failed to fetch genres');
      }
    },

    artists: async (_: any, __: any, { songsCollection }: Context): Promise<string[]> => {
      try {
        const artists = await songsCollection.distinct('artist');
        return artists.sort();
      } catch (error) {
        console.error('Error fetching artists:', error);
        throw new Error('Failed to fetch artists');
      }
    },

    songsCount: async (_: any, __: any, { songsCollection }: Context): Promise<number> => {
      try {
        return await songsCollection.countDocuments();
      } catch (error) {
        console.error('Error counting songs:', error);
        throw new Error('Failed to count songs');
      }
    },

    // Text search functionality
    searchSongs: async (
      _: any, 
      { query, limit = 10 }: { query: string; limit?: number }, 
      { songsCollection }: Context
    ): Promise<Song[]> => {
      try {
        const songs = await songsCollection
          .find({ $text: { $search: query } })
          .limit(limit)
          .toArray();
        return songs.map(song => ({
          ...song,
          id: song._id?.toString(),
        }));
      } catch (error) {
        console.error('Error searching songs:', error);
        throw new Error('Failed to search songs');
      }
    },
  },

  Mutation: {
    addSong: async (_: any, { input }: { input: Omit<Song, 'id'> }, { songsCollection }: Context): Promise<Song> => {
      try {
        const songData = {
          ...input,
          plays: input.plays || 0,
          liked: input.liked || false,
          year: input.year || new Date().getFullYear()
        };
        
        const result = await songsCollection.insertOne(songData);
        const newSong = await songsCollection.findOne({ _id: result.insertedId });
        if (!newSong) throw new Error('Failed to create song');
        
        return {
          ...newSong,
          id: newSong._id?.toString(),
        };
      } catch (error) {
        console.error('Error adding song:', error);
        throw new Error('Failed to add song');
      }
    },

    updateSong: async (
      _: any, 
      { id, input }: { id: string; input: Partial<Song> }, 
      { songsCollection }: Context
    ): Promise<Song | null> => {
      try {
        await songsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: input }
        );
        const updatedSong = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!updatedSong) return null;
        
        return {
          ...updatedSong,
          id: updatedSong._id?.toString(),
        };
      } catch (error) {
        console.error('Error updating song:', error);
        throw new Error('Failed to update song');
      }
    },

    deleteSong: async (_: any, { id }: { id: string }, { songsCollection }: Context): Promise<boolean> => {
      try {
        const result = await songsCollection.deleteOne({ _id: new ObjectId(id) });
        return result.deletedCount > 0;
      } catch (error) {
        console.error('Error deleting song:', error);
        throw new Error('Failed to delete song');
      }
    },

    toggleLike: async (_: any, { id }: { id: string }, { songsCollection }: Context): Promise<Song | null> => {
      try {
        const song = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!song) throw new Error('Song not found');
        
        const newLikedStatus = !song.liked;
        await songsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { liked: newLikedStatus } }
        );
        
        const updatedSong = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!updatedSong) return null;
        
        return {
          ...updatedSong,
          id: updatedSong._id?.toString(),
        };
      } catch (error) {
        console.error('Error toggling like:', error);
        throw new Error('Failed to toggle like');
      }
    },

    incrementPlays: async (_: any, { id }: { id: string }, { songsCollection }: Context): Promise<Song | null> => {
      try {
        await songsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { plays: 1 } }
        );
        
        const updatedSong = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!updatedSong) return null;
        
        return {
          ...updatedSong,
          id: updatedSong._id?.toString(),
        };
      } catch (error) {
        console.error('Error incrementing plays:', error);
        throw new Error('Failed to increment plays');
      }
    },
  },
};