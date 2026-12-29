import { connection } from "next/server";
import { getMovieShelves } from "@/lib/tmdb/server";
import { getMovieCatalogue } from "@/lib/tmdb";
import { MovieFeature } from "@/components/tmdb/MovieFeature";
import { MovieDiscovery } from "@/components/tmdb/MovieDiscovery";
import { MovieGallery } from "@/components/home/MovieGallery";

export const metadata = { title: "Movies · Flurzi Cinema" };

export default async function Page() {
  await connection();
  const movies = await getMovieShelves();
  if (!movies) return <MovieGallery movies={(await getMovieCatalogue()).titles} />;
  return (
    <>
      <MovieFeature movies={movies} />
      <MovieDiscovery movies={movies} />
    </>
  );
}
