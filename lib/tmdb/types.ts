/** Discovery metadata only. A TMDB id never authorizes Flurzi playback. */
export interface Movie {
  id: number;
  mediaType?: "movie" | "tv";
  title: string;
  overview: string;
  releaseDate: string;
  /** TMDB average out of ten. Zero indicates no usable score. */
  rating: number;
  poster: string;
  backdrop: string;
  genres: string[];
}

export interface MovieShelves {
  trending: Movie[];
  nowPlaying: Movie[];
}
