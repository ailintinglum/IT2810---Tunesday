//The Playlist type defines the structure of a playlist object used trough the application.
export type Playlist = {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
  songs?: { id: string; cover: string }[];
};
