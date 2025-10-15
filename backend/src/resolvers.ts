import { Collection, ObjectId, Db, WithId } from "mongodb";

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

export interface Playlist {
  _id?: ObjectId;
  id?: string;
  name: string;
  songIds: string[];
  createdAt: string;
}

export interface Context {
  songsCollection: Collection<Song>;
  db: Db;
}

type DbSong = WithId<Song>;

function toSong(doc: Song | DbSong): Song {
  // Build object without assigning undefined to optional props
  const s: Song = {
    id: (doc as any)._id ? (doc as any)._id.toString() : (doc as any).id,
    title: doc.title,
    artist: doc.artist,
    album: doc.album,
    genre: doc.genre,
    cover: doc.cover,
  };
  if (doc.duration !== undefined) s.duration = doc.duration;
  if (doc.year !== undefined) s.year = doc.year;
  if (doc.plays !== undefined) s.plays = doc.plays;
  if (doc.liked !== undefined) s.liked = doc.liked;
  return s;
}

export const resolvers = {
  Query: {
    // Enhanced paginated songs query with filtering and sorting
    songs: async (
      _: any,
      {
        first = 20,
        offset = 0,
        filter,
        sort,
      }: {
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
          field: "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR" | "PLAYS";
          order: "ASC" | "DESC";
        };
      },
      { songsCollection }: Context,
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
            query.artist = new RegExp(filter.artist, "i");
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
            TITLE: "title",
            ARTIST: "artist",
            ALBUM: "album",
            GENRE: "genre",
            YEAR: "year",
            PLAYS: "plays",
          } as const;
          const field = fieldMap[sort.field] || "title";
          sortObj[field] = sort.order === "DESC" ? -1 : 1;
        } else {
          sortObj.title = 1; // Default sort by title ascending
        }

        // Execute queries
        const [docs, totalCount] = await Promise.all([
          songsCollection
            .find(query)
            .sort(sortObj)
            .skip(offset)
            .limit(first)
            .toArray(),
          songsCollection.countDocuments(query),
        ]);

        return {
          songs: docs.map((doc) => toSong(doc as DbSong)),
          totalCount,
          hasNextPage: offset + first < totalCount,
          hasPreviousPage: offset > 0,
        };
      } catch (error) {
        console.error("Error fetching songs:", error);
        throw new Error("Failed to fetch songs");
      }
    },

    song: async (
      _: any,
      { id }: { id: string },
      { songsCollection }: Context,
    ): Promise<Song | null> => {
      try {
        const doc = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!doc) return null;
        return toSong(doc as DbSong);
      } catch (error) {
        console.error("Error fetching song:", error);
        return null;
      }
    },

    // Playlists
    playlists: async (_: any, __: any, { db }: Context): Promise<Playlist[]> => {
      try {
        const playlistsCol = db.collection<Playlist>("playlists");
        const items = await playlistsCol.find({}).sort({ createdAt: -1 }).toArray();
        return items.map((p) => ({
          ...p,
          id: p._id?.toString(),
        }));
      } catch (error) {
        console.error("Error fetching playlists:", error);
        throw new Error("Failed to fetch playlists");
      }
    },

    playlist: async (
      _: any,
      { id }: { id: string },
      { db }: Context,
    ): Promise<Playlist | null> => {
      try {
        const playlistsCol = db.collection<Playlist>("playlists");
        const p = await playlistsCol.findOne({ _id: new ObjectId(id) });
        if (!p) return null;
        return {
          ...p,
          id: p._id?.toString(),
        };
      } catch (error) {
        console.error("Error fetching playlist:", error);
        throw new Error("Failed to fetch playlist");
      }
    },

    playlistByName: async (
      _: any,
      { name }: { name: string },
      { db }: Context,
    ): Promise<Playlist | null> => {
      try {
        const playlistsCol = db.collection<Playlist>("playlists");
        const p = await playlistsCol.findOne({ name });
        if (!p) return null;
        return {
          ...p,
          id: p._id?.toString(),
        };
      } catch (error) {
        console.error("Error fetching playlist by name:", error);
        throw new Error("Failed to fetch playlist by name");
      }
    },

    // Legacy/analytics/search queries
    songsByGenre: async (
      _: any,
      { genre }: { genre: string },
      { songsCollection }: Context,
    ): Promise<Song[]> => {
      try {
        const docs = await songsCollection.find({ genre }).toArray();
        return docs.map((doc) => toSong(doc as DbSong));
      } catch (error) {
        console.error("Error fetching songs by genre:", error);
        throw new Error("Failed to fetch songs by genre");
      }
    },

    songsByArtist: async (
      _: any,
      { artist }: { artist: string },
      { songsCollection }: Context,
    ): Promise<Song[]> => {
      try {
        const docs = await songsCollection
          .find({ artist: new RegExp(artist, "i") })
          .toArray();
        return docs.map((doc) => toSong(doc as DbSong));
      } catch (error) {
        console.error("Error fetching songs by artist:", error);
        throw new Error("Failed to fetch songs by artist");
      }
    },

    genres: async (_: any, __: any, { songsCollection }: Context): Promise<string[]> => {
      try {
        const genres = await songsCollection.distinct("genre");
        return genres.sort();
      } catch (error) {
        console.error("Error fetching genres:", error);
        throw new Error("Failed to fetch genres");
      }
    },

    artists: async (_: any, __: any, { songsCollection }: Context): Promise<string[]> => {
      try {
        const artists = await songsCollection.distinct("artist");
        return artists.sort();
      } catch (error) {
        console.error("Error fetching artists:", error);
        throw new Error("Failed to fetch artists");
      }
    },

    songsCount: async (_: any, __: any, { songsCollection }: Context): Promise<number> => {
      try {
        return await songsCollection.countDocuments();
      } catch (error) {
        console.error("Error counting songs:", error);
        throw new Error("Failed to count songs");
      }
    },

    searchSongs: async (
      _: any,
      { query, limit = 10 }: { query: string; limit?: number },
      { songsCollection }: Context,
    ): Promise<Song[]> => {
      try {
        const docs = await songsCollection
          .find({ $text: { $search: query } })
          .limit(limit)
          .toArray();
        return docs.map((doc) => toSong(doc as DbSong));
      } catch (error) {
        console.error("Error searching songs:", error);
        throw new Error("Failed to search songs");
      }
    },
  },

  // Field resolvers for Playlist
  Playlist: {
    songs: async (
      parent: Playlist,
      _args: any,
      { songsCollection }: Context
    ): Promise<Song[]> => {
      try {
        const songIds = Array.isArray(parent.songIds) ? parent.songIds : [];
        if (songIds.length === 0) return [];

        const ids = songIds
          .filter((id): id is string => typeof id === "string" && id.length > 0)
          .map((id) => {
            try {
              return new ObjectId(id);
            } catch {
              return null;
            }
          })
          .filter((v): v is ObjectId => v !== null);

        const docs: DbSong[] = await songsCollection
          .find({ _id: { $in: ids } })
          .toArray() as unknown as DbSong[];

        const map = new Map<string, DbSong>(docs.map((d) => [d._id.toString(), d]));

        const orderedDocs = songIds
          .map((id) => map.get(id))
          .filter((doc): doc is DbSong => !!doc);

        return orderedDocs.map((doc) => toSong(doc));
      } catch (error) {
        console.error("Error resolving playlist songs:", error);
        return [];
      }
    },
  },

  Mutation: {
    addSong: async (
      _: any,
      { input }: { input: Omit<Song, "id"> },
      { songsCollection }: Context,
    ): Promise<Song> => {
      try {
        const songData: Omit<Song, "id" | "_id"> = {
          title: input.title,
          artist: input.artist,
          album: input.album,
          genre: input.genre,
          cover: input.cover,
        };
        if (input.duration !== undefined) songData.duration = input.duration;
        if (input.year !== undefined) songData.year = input.year;
        if (input.plays !== undefined) songData.plays = input.plays;
        if (input.liked !== undefined) songData.liked = input.liked;

        const result = await songsCollection.insertOne(songData as any);
        const newDoc = await songsCollection.findOne({ _id: result.insertedId });
        if (!newDoc) throw new Error("Failed to create song");

        return toSong(newDoc as DbSong);
      } catch (error) {
        console.error("Error adding song:", error);
        throw new Error("Failed to add song");
      }
    },

    createPlaylist: async (
      _: any,
      { input }: { input: { name: string; songIds?: string[] } },
      { db }: Context,
    ): Promise<Playlist> => {
      try {
        const playlistsCol = db.collection<Playlist>("playlists");
        const name = input.name?.trim();
        if (!name) throw new Error("Playlist name is required");

        const doc: Omit<Playlist, "_id" | "id"> = {
          name,
          songIds: Array.isArray(input.songIds) ? input.songIds : [],
          createdAt: new Date().toISOString(),
        };

        const result = await playlistsCol.insertOne(doc as any);
        const created = await playlistsCol.findOne({ _id: result.insertedId });
        if (!created) throw new Error("Failed to create playlist");

        return {
          ...created,
          id: created._id?.toString(),
        };
      } catch (error) {
        console.error("Error creating playlist:", error);
        throw new Error("Failed to create playlist");
      }
    },

    updateSong: async (
      _: any,
      { id, input }: { id: string; input: Partial<Song> },
      { songsCollection }: Context,
    ): Promise<Song | null> => {
      try {
        const update: any = {};
        if (input.title !== undefined) update.title = input.title;
        if (input.artist !== undefined) update.artist = input.artist;
        if (input.album !== undefined) update.album = input.album;
        if (input.duration !== undefined) update.duration = input.duration;
        if (input.genre !== undefined) update.genre = input.genre;
        if (input.cover !== undefined) update.cover = input.cover;
        if (input.year !== undefined) update.year = input.year;
        if (input.plays !== undefined) update.plays = input.plays;
        if (input.liked !== undefined) update.liked = input.liked;

        await songsCollection.updateOne({ _id: new ObjectId(id) }, { $set: update });
        const updatedDoc = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!updatedDoc) return null;

        return toSong(updatedDoc as DbSong);
      } catch (error) {
        console.error("Error updating song:", error);
        throw new Error("Failed to update song");
      }
    },

    deleteSong: async (
      _: any,
      { id }: { id: string },
      { songsCollection }: Context,
    ): Promise<boolean> => {
      try {
        const result = await songsCollection.deleteOne({ _id: new ObjectId(id) });
        return result.deletedCount > 0;
      } catch (error) {
        console.error("Error deleting song:", error);
        throw new Error("Failed to delete song");
      }
    },

    toggleLike: async (
      _: any,
      { id }: { id: string },
      { songsCollection }: Context,
    ): Promise<Song | null> => {
      try {
        const doc = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!doc) throw new Error("Song not found");

        const newLikedStatus = !doc.liked;
        await songsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { liked: newLikedStatus } },
        );

        const updatedDoc = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!updatedDoc) return null;

        return toSong(updatedDoc as DbSong);
      } catch (error) {
        console.error("Error toggling like:", error);
        throw new Error("Failed to toggle like");
      }
    },

    incrementPlays: async (
      _: any,
      { id }: { id: string },
      { songsCollection }: Context,
    ): Promise<Song | null> => {
      try {
        await songsCollection.updateOne({ _id: new ObjectId(id) }, { $inc: { plays: 1 } });

        const updatedDoc = await songsCollection.findOne({ _id: new ObjectId(id) });
        if (!updatedDoc) return null;

        return toSong(updatedDoc as DbSong);
      } catch (error) {
        console.error("Error incrementing plays:", error);
        throw new Error("Failed to increment plays");
      }
    },

    addSongToPlaylist: async (
      _: any,
      { playlistId, songId }: { playlistId: string; songId: string },
      { db, songsCollection }: Context,
    ): Promise<Playlist> => {
      try {
        // Validate song exists
        const song = await songsCollection.findOne({ _id: new ObjectId(songId) });
        if (!song) {
          throw new Error("Song does not exist");
        }

        const playlistsCol = db.collection<Playlist>("playlists");
        const _id = new ObjectId(playlistId);

        // Validate playlist exists
        const playlist = await playlistsCol.findOne({ _id });
        if (!playlist) {
          throw new Error("Playlist not found");
        }

        // Add songId once
        await playlistsCol.updateOne(
          { _id },
          { $addToSet: { songIds: songId } },
        );

        const updated = await playlistsCol.findOne({ _id });
        if (!updated) {
          throw new Error("Playlist not found after update");
        }

        return {
          ...updated,
          id: updated._id?.toString(),
        };
      } catch (error) {
        console.error("Error adding song to playlist:", error);
        throw new Error("Failed to add song to playlist");
      }
    },
  },
};