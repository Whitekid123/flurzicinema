"use client";

import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MovieFeature } from "@/components/tmdb/MovieFeature";
import { MovieShelves } from "@/components/tmdb/MovieShelves";
import type { MovieShelves as Shelves } from "@/lib/tmdb/types";
import type { TmdbMovie } from "@/lib/tmdb";
import { EditorialFinale } from "./EditorialScenes";
import { MovieGallery } from "./MovieGallery";
import styles from "./cinema-home.module.css";

export function CinemaHome({ shelves, movies }: { shelves: Shelves | null; movies: TmdbMovie[] }) {
  const lead = shelves?.trending[0] ?? shelves?.nowPlaying[0] ?? movies[0];
  return (
    <div className={styles.home}>
      <Header />
      <main id="main">
        {shelves ? (
          <>
            <MovieFeature movies={shelves} />
            <MovieShelves movies={shelves} />
          </>
        ) : (
          <section className={styles.heroInner}>
            <h1>Find your next film</h1>
            <p>Live charts are temporarily unavailable. Browse the movie guide below.</p>
            <Link className={styles.primary} href="/catalogue">Open movie guide</Link>
          </section>
        )}
        <MovieGallery movies={movies} compact />
      </main>
      {lead && <EditorialFinale movie={lead} homeClassName={styles.homeFinale} />}
      <Footer />
    </div>
  );
}
