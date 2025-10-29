//This is our projects Song-type. It it reused in most of our homemade components and 
// defines how a song looks like in this project.
export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  genre: string;
  cover: string;
  year: number;
  audioUrl: string;
  favourite: boolean;
};
