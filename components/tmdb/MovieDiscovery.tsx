import type { MovieShelves as Shelves } from "@/lib/tmdb/types";
import { Attribution } from "./Attribution";
import { MovieShelves } from "./MovieShelves";
import styles from "./feature.module.css";

export function MovieDiscovery({ movies }: { movies: Shelves }) {
  return (
    <div className={styles.discovery}>
      <MovieShelves movies={movies} />
      <Attribution />
    </div>
  );
}
