import { connection } from "next/server";
import { getMovieShelves } from "@/lib/tmdb/server";
import { MovieDiscovery } from "./MovieDiscovery";

export async function LiveMovies() {
  if (!process.env.TMDB_READ_ACCESS_TOKEN) return null;
  await connection();
  const movies = await getMovieShelves();
  return movies && <MovieDiscovery movies={movies} />;
}
