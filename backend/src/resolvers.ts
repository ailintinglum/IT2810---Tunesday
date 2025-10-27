import { Collection, ObjectId, Db, Filter } from "mongodb";

export interface DbSong {
  _id: ObjectId;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  year?: number;
  audioUrl?: string;
  favourite?: boolean;
}

// API model for songs (what GraphQL returns)
export interface ApiSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration?: string;
  genre: string;
  cover: string;
  year?: number;
  audioUrl?: string;
  favourite?: boolean;
}

export interface DbPlaylist {
  _id: ObjectId;
  name: string;
  songIds: string[];
  createdAt: string;
}

// API model for playlists (what GraphQL returns)
export interface ApiPlaylist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
}

export interface Context {
  songsCollection: Collection<DbSong>;
  db: Db;
}

export type Song = DbSong;

function toSong(doc: DbSong): ApiSong {
  const res: ApiSong = {
    id: doc._id.toHexString(),
    title: doc.title,
    artist: doc.artist,
    album: doc.album,
    genre: doc.genre,
    cover: doc.cover,
  };
  if (doc.duration !== undefined) res.duration = doc.duration;
  if (doc.year !== undefined) res.year = doc.year;
  if (doc.audioUrl !== undefined) res.audioUrl = doc.audioUrl;
  if (doc.favourite !== undefined) res.favourite = doc.favourite; // <-- NYTT

  return res;
}

export const resolvers = {
  Query: {
    // Paginated songs with optional filter and sort
    songs: async (
      _parent: unknown,
      args: {
        first?: number;
        offset?: number;
        filter?: { search?: string; genre?: string; artist?: string; year?: number };
        sort?: { field: "TITLE" | "ARTIST" | "ALBUM" | "GENRE" | "YEAR"; order: "ASC" | "DESC" };
      },
      { songsCollection }: Context,
    ): Promise<{
      songs: ApiSong[];
      totalCount: number;
    }> => {
      const { first, offset = 0, filter, sort } = args;
      const query: Filter<DbSong> = {};
      if (filter) {
        if (filter.search) {
          query.$text = { $search: filter.search };
        }
        if (filter.genre) {
          query.genre = filter.genre;
        }
        if (filter.artist) {
          query.artist = filter.artist;
        }
        if (filter.year) {
          query.year = filter.year;
        }
      }

      const sortObj: Record<string, 1 | -1> = {};
      if (sort) {
        const fieldMap: Record<string, string> = {
          TITLE: "title",
          ARTIST: "artist",
          ALBUM: "album",
          GENRE: "genre",
          YEAR: "year",
        };
        const field = fieldMap[sort.field];
        if (field) {
          sortObj[field] = sort.order === "ASC" ? 1 : -1;
        }
      }

      let cursor = songsCollection.find(query);
      if (Object.keys(sortObj).length > 0) cursor = cursor.sort(sortObj);
      if (offset && offset > 0) cursor = cursor.skip(offset);
      if (first && first > 0) cursor = cursor.limit(first);

      const [docs, totalCount] = await Promise.all([
        cursor.toArray(),
        songsCollection.countDocuments(query),
      ]);
      return {
        songs: docs.map(toSong),
        totalCount
      };
    },
    // Removed redundant block of code

    playlists: async (
      _parent: unknown,
      _args: unknown,
      { db }: Context,
    ): Promise<ApiPlaylist[]> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const items = await playlistsCol.find({}).sort({ createdAt: -1 }).toArray();
      return items.map((p) => ({
        id: p._id.toHexString(),
        name: p.name,
        songIds: p.songIds ?? [],
        createdAt: p.createdAt,
      }));
    },

    playlistByName: async (
      _parent: unknown,
      { name }: { name: string },
      { db }: Context,
    ): Promise<ApiPlaylist | null> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const p = await playlistsCol.findOne({ name });
      if (!p) return null;
      return {
        id: p._id.toHexString(),
        name: p.name,
        songIds: p.songIds ?? [],
        createdAt: p.createdAt,
      };
    },

    searchSongs: async (
      _parent: unknown,
      { query, limit = 50 }: { query: string; limit?: number },
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      let cursor = songsCollection.find({ $text: { $search: query } } as Filter<DbSong>);
      if (limit && limit > 0) {
        cursor = cursor.limit(limit);
      }
      const docs = await cursor.toArray();
      return docs.map(toSong);
    },

    favouriteSongs: async (
      _parent: unknown,
      _args: unknown,
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
      const docs = await songsCollection.find({ favourite: true }).toArray();
      return docs.map(toSong);
    },
  },

  // Field resolvers for Playlist
  Playlist: {
    songs: async (
      parent: ApiPlaylist,
      _args: unknown,
      { songsCollection }: Context,
    ): Promise<ApiSong[]> => {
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

      const docs = await songsCollection.find({ _id: { $in: ids } } as Filter<DbSong>).toArray();

      const map = new Map<string, DbSong>(docs.map((d) => [d._id.toHexString(), d]));
      return songIds
        .map((id) => (id ? map.get(id) : undefined))
        .filter((doc): doc is DbSong => !!doc)
        .map(toSong);
    },
  },

  Mutation: {
    toggleFavourite: async (
      _parent: unknown,
      { id }: { id: string },
      { songsCollection }: Context,
    ): Promise<ApiSong> => {
      const _id = new ObjectId(id);

      const existing = await songsCollection.findOne({ _id });
      if (!existing) {
        throw new Error("Song not found");
      }

      const newValue = !existing.favourite;

      await songsCollection.updateOne(
        { _id },
        { $set: { favourite: newValue } }
      );

      const updated = await songsCollection.findOne({ _id });
      if (!updated) {
        throw new Error("Song not found after update");
      }

      return toSong(updated);
    },

    createPlaylist: async (
      _parent: unknown,
      { input }: { input: { name: string; songIds?: string[] } },
      { db }: Context,
    ): Promise<ApiPlaylist> => {
      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const name = input.name?.trim();

      const doc: Omit<DbPlaylist, "_id"> = {
        name,
        songIds: Array.isArray(input.songIds) ? input.songIds : [],
        createdAt: new Date().toISOString(),
      };

      const result = await playlistsCol.insertOne(doc as DbPlaylist);
      const created = await playlistsCol.findOne({ _id: result.insertedId });
      if (!created) throw new Error("Failed to create playlist");

      return {
        id: created._id.toHexString(),
        name: created.name,
        songIds: created.songIds ?? [],
        createdAt: created.createdAt,
      };
    },

    addSongToPlaylist: async (
      _parent: unknown,
      { playlistId, songId }: { playlistId: string; songId: string },
      { db }: Context,
    ): Promise<ApiPlaylist> => {

      const playlistsCol = db.collection<DbPlaylist>("playlists");
      const _id = new ObjectId(playlistId);

      await playlistsCol.updateOne({ _id }, { $addToSet: { songIds: songId } });

      const updated = await playlistsCol.findOne({ _id });
      if (!updated) throw new Error("Playlist not found after update");

      return {
        id: updated._id.toHexString(),
        name: updated.name,
        songIds: updated.songIds ?? [],
        createdAt: updated.createdAt,
      };
    },
  },
};
