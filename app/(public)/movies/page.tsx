import { connection } from "next/server";
import { getPublicTitles } from "@/lib/catalog/provider";
import { getMovieShelves } from "@/lib/tmdb/server";
import { Breadcrumbs, PageIntro, CinemaSpotlight, DemoNotice } from "@/components/public/Primitives";
import { CatalogExplorer } from "@/components/public/CatalogExplorer";
import { MovieFeature } from "@/components/tmdb/MovieFeature";
import { MovieDiscovery } from "@/components/tmdb/MovieDiscovery";

export const metadata = { title: "Movies · Flurzi Cinema" };

export default async function Page() {
  const configured = Boolean(process.env.TMDB_READ_ACCESS_TOKEN);
  if (configured) await connection();
  const [titles, movies] = await Promise.all([getPublicTitles().catch(() => null), getMovieShelves()]);
  const featured = titles?.find(t => t.format === "Film");
  return (
    <>
      {movies ? (
        <>
          <MovieFeature movies={movies} />
          <MovieDiscovery movies={movies} />
        </>
      ) : (
        <>
          <div className="wrap">
            <Breadcrumbs items={[{ label: "Movies" }]} />
            <PageIntro eyebrow="THE CINEMA COLLECTION" title="A different world." emphasis="Every time."
              description="Great journeys, intimate moments, unexpected discoveries. Make a little room for the extraordinary." />
            {configured && <p role="status">Movie charts are temporarily unavailable. Please try again later.</p>}
          </div>
          {featured && <CinemaSpotlight title={featured} eyebrow="FEATURED FILM · CATALOG PREVIEW" />}
        </>
      )}
      {titles ? (
        <>
          <div className="wrap public-section-heading public-section">
            <div><p className="eyebrow">FIND YOUR NEXT FILM</p><h2>The film collection.</h2></div>
            <DemoNotice />
          </div>
          <CatalogExplorer titles={titles} format="Film" />
        </>
      ) : <p className="wrap public-empty" role="status">The Flurzi collection is temporarily unavailable.</p>}
    </>
  );
}
