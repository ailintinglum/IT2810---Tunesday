export type SongCardProps = {
  title: string;
  artist?: string;
  album?: string;
  duration?: number;
  coverUrl?: string;
  onClick?: () => void;
  className?: string;
  isFavorited?: boolean;
  onFavoriteClick?: () => void;
}