import "server-only";
import { getMovieCatalogue, type TmdbMovie } from "@/lib/tmdb";
import { getMovieShelves, getTmdbShelves } from "@/lib/tmdb/server";
import { getSeriesShelves } from "@/lib/tmdb/tv";
import type { Movie } from "@/lib/tmdb/types";
import type { PublicTitle } from "@/types/public";

function publicRecord(item: Movie | TmdbMovie, rank: number): PublicTitle {
  const type = "mediaType" in item && item.mediaType === "tv" ? "tv" : "movie";
  const id = `tmdb-${type}-${item.id}`;
  const year = "year" in item ? item.year : Number(item.releaseDate.slice(0, 4));
  return {
    id, slug: id, title: item.title, synopsis: item.overview,
    format: type === "tv" ? "Series" : "Film", genre: item.genres.join(" / "), genres: item.genres,
    runtime: "runtime" in item && item.runtime ? `${item.runtime} min` : "",
    releaseYear: year, poster: item.poster || item.backdrop, backdrop: item.backdrop || item.poster,
    rating: item.rating > 0 ? { value: Number(item.rating.toFixed(1)), outOf: 10, source: "TMDB" } : undefined,
    contentSource: "tmdb", externalMetadataId: `tmdb:${type}:${item.id}`,
    isLicensedForPlayback: false, availability: "Listed on TMDB", credits: [],
    accentColor: "#f0c278", featured: rank < 5, discoveryRank: rank,
    tagline: "", addedAt: "", collection: "", originalConcept: false,
  };
}

// Interleave real film and TV entries so the reel includes both formats.
// TMDB movie and TV IDs occupy separate namespaces.
export async function discoveryTitles(): Promise<PublicTitle[]> {
  const [movies, series, guide, upcoming] = await Promise.all([
    getMovieShelves(), getSeriesShelves(), getMovieCatalogue(), getTmdbShelves("movie", "movie/upcoming"),
  ]);
  const records = new Map<string, PublicTitle>();
  function add(item?: Movie | TmdbMovie) {
    if (!item) return;
    const title = publicRecord(item, records.size);
    if (!records.has(title.id)) records.set(title.id, title);
  }
  const films = movies?.trending ?? [];
  const shows = series?.trending ?? [];
  for (let i = 0; i < Math.max(films.length, shows.length); i++) {
    add(films[i]);
    add(shows[i]);
  }
  movies?.nowPlaying.forEach(add);
  series?.nowPlaying.forEach(add);
  guide.titles.forEach(add);
  upcoming?.nowPlaying.forEach(add);
  return [...records.values()];
}
