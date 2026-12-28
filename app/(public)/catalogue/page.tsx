import { MovieGallery } from "@/components/home/MovieGallery";
import { getMovieCatalogue } from "@/lib/tmdb";

export const revalidate = 3600;

export const metadata = {
  title: "Movie guide",
  description: "Browse movie posters, synopses, genres and ratings from TMDB on Flurzi Cinema.",
};

export default async function CataloguePage() {
  const { titles } = await getMovieCatalogue().catch(() => ({ titles: [] }));
  return <MovieGallery movies={titles} />;
}
