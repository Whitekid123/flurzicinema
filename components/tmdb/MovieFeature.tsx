"use client";

import { useEffect, useRef, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import type { Movie, MovieShelves } from "@/lib/tmdb/types";
import { MovieDialog } from "./MovieShelves";
import styles from "./feature.module.css";

function FeatureCopy({ movie, active, rank }: { movie: Movie; active: boolean; rank: number }) {
  const metadata = [movie.releaseDate.slice(0, 4), ...movie.genres.slice(0, 2)].filter(Boolean);
  const Title = active ? "h1" : "div";
  return (
    <div className={styles.slide} aria-hidden={!active}>
      <p className={styles.kicker}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m2 17 7-7 4 4 9-9M15 5h7v7"/>
        </svg>
        {rank ? `#${rank} trending this week` : "Now playing in theaters"}
      </p>
      <Title className={styles.title} data-long={movie.title.length > 32}>{movie.title}</Title>
      <p className={styles.meta}>
        {movie.rating > 0 && <strong><span aria-hidden="true">★</span> {movie.rating.toFixed(1)} TMDB</strong>}
        {metadata.join("  ·  ")}
      </p>
      {movie.overview && <p className={styles.summary}>{movie.overview}</p>}
    </div>
  );
}

export function MovieFeature({ movies }: { movies: MovieShelves }) {
  const weekly = movies.trending.length > 0;
  const picks = (weekly ? movies.trending : movies.nowPlaying ?? []).slice(0, 5);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const feature = useRef<HTMLElement>(null);
  const rotate = playing && visible && !open && picks.length > 1;
  const movie = picks[index] ?? picks[0];
  const hasMovie = Boolean(movie);

  useEffect(() => {
    const element = feature.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPlaying(!motion.matches);
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(element);
    syncMotion();
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [hasMovie]);

  useEffect(() => {
    if (!rotate) return;
    const interval = window.setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]")) {
        setIndex(current => (current + 1) % picks.length);
      }
    }, 7000);
    return () => window.clearInterval(interval);
  }, [rotate, picks.length]);

  if (!movie) return null;
  const inTheaters = Boolean(movies.nowPlaying?.length);
  return (
    <section ref={feature} className={styles.feature} aria-label="Featured movies" data-rotating={rotate}>
      <div className={styles.scene} aria-hidden="true">
        {picks.map((pick, i) => (
          <div key={pick.id} className={styles.frame} data-current={pick.id === movie.id}>
            {(pick.backdrop || pick.poster) && (
              <Artwork src={pick.backdrop || pick.poster} alt="" fill sizes="100vw"
                loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "low"} />
            )}
          </div>
        ))}
      </div>
      <div className={styles.copy}>
        <div className={styles.slides} aria-live={rotate ? "off" : "polite"} aria-atomic="true">
          {picks.map((pick, i) => (
            <FeatureCopy key={pick.id} movie={pick} active={pick.id === movie.id} rank={weekly ? i + 1 : 0} />
          ))}
        </div>
        <div className={styles.actions} onFocus={e => {
          if (e.target.matches(":focus-visible")) setPlaying(false);
        }}>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog">
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 11v5M12 7v.1"/>
            </svg>
            Movie details
          </button>
          <a href={inTheaters ? "#now-playing" : "#trending"}>
            {inTheaters ? "In theaters" : "Trending"}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M8 2v12m-5-5 5 5 5-5"/>
            </svg>
          </a>
        </div>
      </div>
      {picks.length > 1 && (
        <div className={styles.controls}>
          <button type="button" className={styles.playback} onClick={() => setPlaying(value => !value)}
            aria-label={playing ? "Pause featured movies" : "Play featured movies"}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d={playing ? "M3 2h3.5v12H3zm6.5 0H13v12H9.5z" : "M3 1.5 14 8 3 14.5z"}/>
            </svg>
          </button>
          <div className={styles.picker} role="group" aria-label="Choose featured movie" onFocus={() => setPlaying(false)}>
            {picks.map((pick, i) => (
              <button type="button" key={pick.id} aria-label={pick.title}
                aria-pressed={pick.id === movie.id} onClick={() => { setPlaying(false); setIndex(i); }}>
                <span aria-hidden="true">{i + 1}</span>
                {(pick.backdrop || pick.poster) && <Artwork src={pick.backdrop || pick.poster} alt="" fill sizes="96px"/>}
              </button>
            ))}
          </div>
        </div>
      )}
      <MovieDialog movie={open ? movie : null} onClose={() => setOpen(false)} />
    </section>
  );
}
