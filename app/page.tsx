import { CinemaHome } from "@/components/home/CinemaHome";
import { getPublicTitles } from "@/lib/catalog/provider";
import { getMovieCatalogue } from "@/lib/tmdb";

export const revalidate = 3600;

export default async function Page() {
  const [titles, catalogue] = await Promise.all([
    getPublicTitles({ timeoutMs: 4000 }).catch(() => []),
    getMovieCatalogue().catch(() => ({ titles: [] })),
  ]);
  return <CinemaHome titles={titles} movies={catalogue.titles.slice(0, 10)} demo={!process.env.FLURZI_CATALOG_API_URL} />;
}
