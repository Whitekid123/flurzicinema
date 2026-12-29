import "server-only";
import { tmdbImageUrl } from "@/lib/catalog/adapters";
import type { Movie, MovieShelves } from "./types";

const hour = 3600;
const day = 24 * hour;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

async function readTmdb(path: string, token: string, revalidate: number): Promise<Record<string, unknown>> {
  try {
    const response = await fetch(`https://api.themoviedb.org/3/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      cache: "force-cache",
      next: { revalidate },
    });
    if (!response.ok) return {};
    const data: unknown = await response.json();
    return isRecord(data) ? data : {};
  } catch {
    // A timeout or invalid response should affect only the failed feed.
    return {};
  }
}

function artwork(images: unknown, path: unknown, size: "w500" | "w1280") {
  if (!isRecord(images) || images.secure_base_url !== "https://image.tmdb.org/t/p/") return "";
  if (typeof path !== "string" || !/^\/[\w-]+\.(?:jpg|jpeg|png|webp)$/i.test(path)) return "";
  const sizes = size === "w500" ? images.poster_sizes : images.backdrop_sizes;
  if (!Array.isArray(sizes)) return "";
  return tmdbImageUrl(path, images.secure_base_url, size, sizes) ?? "";
}

function releaseDate(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value) ? value : "";
}

function titles(results: unknown, images: unknown, genres: Map<number, string>, mediaType: "movie" | "tv"): Movie[] {
  if (!Array.isArray(results)) return [];
  const items: Movie[] = [];
  const seen = new Set<number>();
  for (const row of results) {
    if (!isRecord(row) || row.adult !== false || row.softcore || row.video) continue;
    if (row.media_type && row.media_type !== mediaType) continue;
    const { id, vote_average, vote_count, genre_ids } = row;
    const title = mediaType === "tv" ? row.name : row.title;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0 || seen.has(id)) continue;
    if (typeof title !== "string" || !title.trim()) continue;
    seen.add(id);
    const rated = typeof vote_count === "number" && vote_count > 0 &&
      typeof vote_average === "number" && vote_average > 0 && vote_average <= 10;
    items.push({
      id,
      ...(mediaType === "tv" ? { mediaType } : {}),
      title: title.trim(),
      overview: typeof row.overview === "string" ? row.overview.trim() : "",
      releaseDate: releaseDate(mediaType === "tv" ? row.first_air_date : row.release_date),
      rating: rated ? vote_average : 0,
      poster: artwork(images, row.poster_path, "w500"),
      backdrop: artwork(images, row.backdrop_path, "w1280"),
      genres: Array.isArray(genre_ids) ? genre_ids.flatMap(id => genres.get(id) ?? []) : [],
    });
  }
  return items;
}

async function loadShelves(expanded: boolean, mediaType: "movie" | "tv" = "movie", secondary = "movie/now_playing") {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim() ?? "";
  if (!token) return null;

  // Only Android requests the larger collection. Keep paths and page counts server-controlled.
  async function pages(category: "popular" | "top_rated") {
    if (!expanded) return [];
    const batches = await Promise.all(Array.from({ length: 5 }, (_, index) =>
      readTmdb(`movie/${category}?language=en-US&page=${index + 1}`, token, hour)));
    return batches.flatMap(batch => Array.isArray(batch.results) ? batch.results : []);
  }

  const [weekly, playing, config, genreList, popular, topRated] = await Promise.all([
    readTmdb(`trending/${mediaType}/week?language=en-US`, token, hour),
    readTmdb(`${secondary}?language=en-US`, token, hour),
    readTmdb("configuration", token, day),
    readTmdb(`genre/${mediaType}/list?language=en-US`, token, day),
    pages("popular"), pages("top_rated"),
  ]);
  const genres = new Map<number, string>();
  if (Array.isArray(genreList.genres)) {
    for (const genre of genreList.genres) {
      if (isRecord(genre) && typeof genre.id === "number" && typeof genre.name === "string") {
        genres.set(genre.id, genre.name);
      }
    }
  }

  const trending = titles(weekly.results, config.images, genres, mediaType);
  const nowPlaying = titles(playing.results, config.images, genres, mediaType);
  return { trending, nowPlaying, popular: titles(popular, config.images, genres, mediaType),
    topRated: titles(topRated, config.images, genres, mediaType) };
}

export function getMovieShelves() {
  return getTmdbShelves("movie", "movie/now_playing");
}

export async function getTmdbShelves(
  ...[mediaType, secondary]: ["movie", "movie/now_playing" | "movie/upcoming"] | ["tv", "tv/on_the_air"]
): Promise<MovieShelves | null> {
  const lists = await loadShelves(false, mediaType, secondary);
  if (!lists || !(lists.trending.length || lists.nowPlaying.length)) return null;
  return { trending: lists.trending, nowPlaying: lists.nowPlaying };
}

export async function getAndroidDiscovery() {
  const lists = await loadShelves(true);
  if (!lists) return null;
  const titles = new Map<number, Movie>();
  const shelves: Record<string, number[]> = {};
  for (const [key, rows] of Object.entries(lists)) {
    shelves[key] = [];
    for (const movie of rows) {
      if (!movie.poster) continue;
      shelves[key].push(movie.id);
      if (!titles.has(movie.id)) titles.set(movie.id, movie);
    }
  }
  if (!titles.size) return null;
  return {
    generatedAt: Date.now(),
    shelves,
    titles: Array.from(titles.values(), movie => ({
      ...movie, year: Number(movie.releaseDate.slice(0, 4)), overview: movie.overview.slice(0, 800),
      rating: Math.round(movie.rating * 10) / 10,
    })),
  };
}
