import { CinemaHome } from "@/components/home/CinemaHome";
import { getMovieCatalogue } from "@/lib/tmdb";
import { getMovieShelves } from "@/lib/tmdb/server";

export const revalidate = 3600;

export default async function Page() {
  const [shelves, catalogue] = await Promise.all([getMovieShelves(), getMovieCatalogue()]);
  return <CinemaHome shelves={shelves} movies={catalogue.titles.slice(0, 10)} />;
}
