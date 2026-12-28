import { getMovieShelves } from "@/lib/tmdb/server";
import { CinemaHome } from "@/components/home/CinemaHome";
import { getPublicTitles } from "@/lib/catalog/provider";
import { getMovieCatalogue } from "@/lib/tmdb";

export const revalidate = 3600;

export default async function Page() {
  const [titles, catalogue, shelves] = await Promise.all([
    getPublicTitles({ timeoutMs: 4000 }).catch(() => []),
    getMovieCatalogue().catch(() => ({ titles: [] })),
    getMovieShelves(),
  ]);
  return <CinemaHome titles={titles} shelves={shelves} movies={catalogue.titles.slice(0, 10)} demo={!process.env.FLURZI_CATALOG_API_URL} />;
}
