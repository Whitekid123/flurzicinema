"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SaveStory } from "@/components/public/DetailControls";
import { Artwork } from "@/components/ui/Artwork";
import { Modal } from "@/components/ui/Modal";
import type { TmdbMovie } from "@/lib/tmdb";
import styles from "./movie-gallery.module.css";

function MovieDetails({ movie, close }: { movie: TmdbMovie; close: () => void }) {
  return (
    <Modal title={movie.title} wide onClose={close}>
      <article className={styles.details}>
        <div className={styles.backdrop}>
          <Artwork src={movie.backdrop || movie.poster} alt="" fill sizes="(max-width: 800px) 100vw, 800px" />
          {movie.logo && <div className={styles.logo}><Artwork src={movie.logo} alt="" fill sizes="260px" /></div>}
        </div>
        <h2>{movie.title}</h2>
        <p className={styles.facts}>
          {movie.year > 0 && <span>{movie.year}</span>}
          {movie.runtime > 0 && <span>{movie.runtime} min</span>}
          {movie.rating > 0 && <span>★ {movie.rating.toFixed(1)}/10 on TMDB</span>}
        </p>
        {movie.genres.length > 0 && <p>{movie.genres.join(" · ")}</p>}
        {movie.overview && <p>{movie.overview}</p>}
        <SaveStory id={`tmdb-movie-${movie.id}`} />
        <a className={styles.link} href={`https://www.themoviedb.org/movie/${movie.id}`} target="_blank" rel="noopener noreferrer">
          More on TMDB <span aria-hidden="true">↗</span>
        </a>
      </article>
    </Modal>
  );
}

export function MovieGallery({ movies, compact = false }: { movies: TmdbMovie[]; compact?: boolean }) {
  const [selected, setSelected] = useState<TmdbMovie | null>(null);
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const genres = Array.from(new Set(movies.flatMap(movie => movie.genres))).sort();
  const needle = query.trim().toLowerCase();
  const results = movies.filter(movie =>
    (!genre || movie.genres.includes(genre)) &&
    [movie.title, movie.year, ...movie.genres].join(" ").toLowerCase().includes(needle)
  );

  if (compact && !movies.length) return null;
  return (
    <section className={styles.guide} aria-labelledby="movie-guide">
      <div className={styles.heading}>
        {compact ? (
          <>
            <h2 id="movie-guide">Movie guide</h2>
            <Link className={styles.link} href="/catalogue">See all <span aria-hidden="true">→</span></Link>
          </>
        ) : <h1 id="movie-guide">Movie guide</h1>}
      </div>
      <p className={styles.intro}>Discover movies, artwork and ratings from TMDB. Listings don’t indicate streaming availability.</p>
      {!movies.length ? (
        <div className={styles.empty}>
          <p>The movie guide is temporarily unavailable.</p>
          <button type="button" className={styles.link} onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : !compact && (
        <>
          <div className={styles.filters} role="search" aria-label="Movie guide">
            <input type="search" aria-label="Search the movie guide" placeholder="Search by movie, genre or year"
              value={query} onChange={event => setQuery(event.target.value)} />
            <select aria-label="Filter by genre" value={genre} onChange={event => setGenre(event.target.value)}>
              <option value="">All genres</option>
              {genres.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
          <div className={styles.summary}>
            <span role="status">{results.length ? `${results.length} ${results.length === 1 ? "movie" : "movies"}` : "No matching movies"}</span>
            {(query || genre) && <button type="button" className={styles.link} onClick={() => { setQuery(""); setGenre(""); }}>Clear filters</button>}
          </div>
        </>
      )}
      {results.length > 0 && (
        <ul className={compact ? styles.rail : styles.grid}>
          {results.map(movie => (
            <li key={movie.id}>
              <button className={styles.card} type="button" onClick={() => setSelected(movie)} aria-haspopup="dialog">
                <span className={styles.poster}>
                  <Artwork src={movie.poster || movie.backdrop} alt="" fill sizes="(max-width: 520px) 44vw, 220px" />
                  {movie.rating > 0 && <span className={styles.rating}>★ {movie.rating.toFixed(1)}</span>}
                </span>
                <strong>{movie.title}</strong>
                <span className={styles.meta}>{[movie.year || "", movie.genres[0]].filter(Boolean).join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.credit}>
        <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">
          <Image src="/brand/tmdb.svg" alt="TMDB" width={82} height={11} unoptimized />
        </a>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </div>
      {selected && <MovieDetails movie={selected} close={() => setSelected(null)} />}
    </section>
  );
}
