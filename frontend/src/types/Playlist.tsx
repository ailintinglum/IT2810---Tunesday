export type Playlist = {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
  songs?: { id: string; cover: string }[];
};