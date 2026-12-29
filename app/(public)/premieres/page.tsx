import { getTmdbShelves } from "@/lib/tmdb/server";
import { MovieShelves } from "@/components/tmdb/MovieShelves";
import { Attribution } from "@/components/tmdb/Attribution";
import styles from "@/components/tmdb/feature.module.css";

export const metadata = { title: "Coming soon · Flurzi Cinema" };
export const revalidate = 3600;

export default async function Page() {
  const movies = await getTmdbShelves("movie", "movie/upcoming");
  return (
    <>
      <div className="wrap public-section">
        <h1>Coming soon</h1>
        <p className="public-lead">Theatrical release dates vary by country.</p>
      </div>
      <div className={styles.discovery}>
        {movies?.nowPlaying.length ? (
          <MovieShelves movies={{ trending: [], nowPlaying: movies.nowPlaying }} nowPlayingTitle="Upcoming movies" />
        ) : <p className="wrap public-empty">Upcoming releases are temporarily unavailable.</p>}
        <Attribution />
      </div>
    </>
  );
}
