"use client";

import { useState, type KeyboardEvent } from "react";
import { SaveStory } from "@/components/public/DetailControls";
import { ContentRow } from "@/components/streaming/ContentUI";
import { Artwork } from "@/components/ui/Artwork";
import { Modal } from "@/components/ui/Modal";
import type { Movie, MovieShelves as Shelves } from "@/lib/tmdb/types";
import styles from "./MovieShelves.module.css";

function Rating({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span className={styles.rating}>
      <span aria-hidden="true">★</span> {value.toFixed(1)}
      <span className="sr-only"> out of 10 on TMDB</span>
    </span>
  );
}

export function MovieDialog({ movie, onClose }: { movie: Movie | null; onClose: () => void }) {
  if (!movie) return null;
  return (
    <Modal title={movie.title} wide onClose={onClose}>
      {movie.backdrop && (
        <div className={styles.backdrop}>
          <Artwork src={movie.backdrop} alt="" fill sizes="(max-width: 870px) 92vw, 800px" loading="eager" />
        </div>
      )}
      <div className={styles.details}>
        <h2>{movie.title}</h2>
        <div className={styles.meta}>
          <Rating value={movie.rating} />
          {movie.releaseDate && (
            <time dateTime={movie.releaseDate}>
              {new Date(movie.releaseDate).toLocaleDateString("en-US", {
                dateStyle: "long",
                timeZone: "UTC",
              })}
            </time>
          )}
          {movie.genres.length > 0 && <span>{movie.genres.join(" · ")}</span>}
        </div>
        {movie.overview && <p>{movie.overview}</p>}
        <SaveStory id={`tmdb-${movie.mediaType ?? "movie"}-${movie.id}`} />
        <a href={`https://www.themoviedb.org/${movie.mediaType ?? "movie"}/${movie.id}`} target="_blank" rel="noopener noreferrer">
          View on TMDB
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M3 13 13 3M4 3h9v9" />
          </svg>
        </a>
      </div>
    </Modal>
  );
}

function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const card = event.currentTarget.closest("li");
  if (!card) return;
  const targets: Record<string, Element | null | undefined> = {
    ArrowLeft: card.previousElementSibling,
    ArrowRight: card.nextElementSibling,
    Home: card.parentElement?.firstElementChild,
    End: card.parentElement?.lastElementChild,
  };
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  targets[event.key]?.querySelector("button")?.focus();
}

function Shelf({ id, title, items, ranked, onSelect }: {
  id: string;
  title: string;
  items: Movie[];
  ranked?: boolean;
  onSelect: (movie: Movie) => void;
}) {
  if (!items.length) return null;
  return (
    <div id={id} className={styles.shelf}>
      <ContentRow title={title}>
        {items.map((movie, index) => (
          <li key={movie.id}>
            <button
              className={styles.card}
              type="button"
              aria-label={`View ${movie.title} details`}
              aria-describedby={ranked ? `weekly-rank-${movie.id}` : undefined}
              aria-haspopup="dialog"
              onKeyDown={moveFocus}
              onClick={() => onSelect(movie)}
            >
              <span className={styles.poster}>
                <Artwork src={movie.poster || movie.backdrop} alt="" fill sizes="(max-width: 650px) 42vw, 240px" />
                {ranked && (
                  <span id={`weekly-rank-${movie.id}`} className={styles.rank}>
                    <span className="sr-only">Number </span>{index + 1}
                  </span>
                )}
              </span>
              <strong dir="auto">{movie.title}</strong>
              <span className={styles.meta}>
                <Rating value={movie.rating} />
                <span>{[movie.releaseDate.slice(0, 4), movie.genres[0]].filter(Boolean).join(" · ")}</span>
              </span>
            </button>
          </li>
        ))}
      </ContentRow>
    </div>
  );
}

export function MovieShelves({
  movies,
  trendingTitle = "Trending This Week",
  nowPlayingTitle = "Now Playing in Theaters",
  ranked = true,
}: {
  movies: Shelves;
  trendingTitle?: string;
  nowPlayingTitle?: string;
  ranked?: boolean;
}) {
  const [selected, setSelected] = useState<Movie | null>(null);
  return (
    <div className={styles.shelves}>
      <Shelf id="trending" title={trendingTitle} items={movies.trending} ranked={ranked} onSelect={setSelected} />
      <Shelf id="now-playing" title={nowPlayingTitle} items={movies.nowPlaying} onSelect={setSelected} />
      <MovieDialog movie={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
