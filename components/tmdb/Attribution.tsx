import Image from "next/image";
import styles from "./feature.module.css";

export function Attribution() {
  return (
    <div className={styles.credits}>
      <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">
        <Image src="/brand/tmdb.svg" width={100} height={13} alt="TMDB" />
      </a>
      <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
    </div>
  );
}
