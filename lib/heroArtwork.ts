import type { Movie } from "@/types/cinema";
export function heroArtwork(movie: Movie): string[] {
  return [...new Set([movie.backdrop, movie.poster].filter(Boolean))];
}
