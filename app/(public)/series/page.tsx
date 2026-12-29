import { connection } from "next/server";
import { Breadcrumbs } from "@/components/public/Primitives";
import { Attribution } from "@/components/tmdb/Attribution";
import { MovieShelves } from "@/components/tmdb/MovieShelves";
import styles from "@/components/tmdb/feature.module.css";
import { getSeriesShelves } from "@/lib/tmdb/tv";

export const metadata = { title: "Series · Flurzi Cinema" };

export default async function Page() {
  await connection();
  const series = await getSeriesShelves();
  return (
    <>
      <div className="wrap">
        <Breadcrumbs items={[{ label: "Series" }]} />
        <h1 className="public-section-heading">Series</h1>
      </div>
      {series ? (
        <div className={styles.discovery}>
          <MovieShelves movies={series} nowPlayingTitle="On the Air" />
          <Attribution />
        </div>
      ) : (
        <p className="wrap public-empty" role="status">Series are temporarily unavailable. Please try again later.</p>
      )}
    </>
  );
}
