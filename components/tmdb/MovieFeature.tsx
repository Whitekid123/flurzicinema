"use client";

import { useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import type { MovieShelves } from "@/lib/tmdb/types";
import { MovieDialog } from "./MovieShelves";
import styles from "./feature.module.css";

export function MovieFeature({ movies }: { movies: MovieShelves }) {
  const weekly = movies.trending.length > 0;
  const source = weekly ? movies.trending : movies.nowPlaying;
  const illustrated = source.filter(movie => movie.backdrop);
  const picks = (illustrated.length ? illustrated : source).slice(0, 5);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const movie = picks[index] ?? picks[0];
  if (!movie) return null;

  const rank = source.indexOf(movie) + 1;
  const metadata = [movie.releaseDate.slice(0, 4), ...movie.genres.slice(0, 2)].filter(Boolean);
  return (
    <section className={styles.feature} aria-label="Featured movies">
      {movie.backdrop && (
        <div className={styles.scene} aria-hidden="true" key={movie.id}>
          <Artwork src={movie.backdrop} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" />
        </div>
      )}
      <div className={styles.copy}>
        <div aria-live="polite" aria-atomic="true">
          <p className={styles.kicker}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m2 17 7-7 4 4 9-9M15 5h7v7"/>
            </svg>
            {weekly ? `#${rank} trending this week` : "Now playing in theaters"}
          </p>
          <h1 className={styles.title} data-long={movie.title.length > 32}>{movie.title}</h1>
          <p className={styles.meta}>
            {movie.rating > 0 && <strong><span aria-hidden="true">★</span> {movie.rating.toFixed(1)} TMDB</strong>}
            {metadata.join("  ·  ")}
          </p>
          {movie.overview && <p className={styles.summary}>{movie.overview}</p>}
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog">
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 11v5M12 7v.1"/>
            </svg>
            Movie details
          </button>
          <a href={movies.nowPlaying.length ? "#now-playing" : "#trending"}>
            {movies.nowPlaying.length ? "In theaters" : "Trending"}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M8 2v12m-5-5 5 5 5-5"/>
            </svg>
          </a>
        </div>
      </div>
      {picks.length > 1 && (
        <div className={styles.picker} role="group" aria-label="Choose featured movie">
          {picks.map((pick, i) => (
            <button type="button" key={pick.id} aria-label={pick.title}
              aria-pressed={pick.id === movie.id} onClick={() => setIndex(i)}>
              <span aria-hidden="true">{i + 1}</span>
              {pick.backdrop && <Artwork src={pick.backdrop} alt="" fill sizes="96px"/>}
            </button>
          ))}
        </div>
      )}
      <MovieDialog movie={open ? movie : null} onClose={() => setOpen(false)} />
    </section>
  );
}
