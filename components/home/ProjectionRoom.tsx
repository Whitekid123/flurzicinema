"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Artwork } from "@/components/ui/Artwork";
import { titleHref } from "@/data/catalog";
import type { PublicTitle } from "@/types/public";
import { useSavedStories } from "@/lib/useSavedStories";
import { MovieRows } from "./MovieRows";
import { heroArtwork } from "@/lib/heroArtwork";
import styles from "./projection-room.module.css";
import type { createProjectionScene } from "./ProjectionScene";

type ProjectionScene = NonNullable<Awaited<ReturnType<typeof createProjectionScene>>>;

export function ProjectionRoom({titles}: {titles: PublicTitle[]}) {
  const movies = useMemo(() => [...titles].sort((a,b) => Number(b.featured)-Number(a.featured)).slice(0,5), [titles]);
  const [reel,setReel] = useState(false);
  const {saved,toggleSaved,storageError} = useSavedStories();
  const featured = movies.findIndex(movie => movie.featured);
  const [selected, setSelected] = useState(Math.max(0, featured));
  const [ready, setReady] = useState(false);
  const [entering, setEntering] = useState(false);
  const [paused, setPaused] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [stageVisible, setStageVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const pausedPreference = useRef(false);
  const artwork = useMemo(() => [...new Set(movies.map(movie => movie.backdrop || movie.poster).filter(Boolean))], [movies]);
  const orbitArtwork = useMemo(() => [...new Set(movies.map(movie => {
    const extra = heroArtwork(movie).find(source => source !== movie.backdrop && source !== movie.poster);
    return extra || movie.backdrop || movie.poster;
  }).filter(Boolean))], [movies]);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ProjectionScene | null>(null);
  const entryTimer = useRef<number | undefined>(undefined);
  const router = useRouter();
  const movie = movies[selected] ?? movies[0];
  const href = titleHref({ slug: movie.slug || movie.id, format: movie.format });
  const titleAction = movie.format === "Series" ? "View series details" : "View film details";

  useEffect(() => {
    const target = stage.current;
    if (!target) return;
    let inView = true;
    const update = () => setStageVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.08 });
    observer.observe(target);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const target = host.current;
    const surface = canvas.current;
    if (!target || !surface) return;
    const preferences = window.matchMedia("(prefers-reduced-motion: reduce)");
    let revision = 0;

    function release() {
      scene.current?.dispose();
      scene.current = null;
    }
    async function sync() {
      const current = ++revision;
      release();
      setReady(false);
      setMotionAllowed(!preferences.matches);
      if (!reel || preferences.matches || !target || !surface) return;
      try {
        const { createProjectionScene } = await import("./ProjectionScene");
        if (current !== revision) return;
        const instance = await createProjectionScene(target, surface, artwork, () => current === revision);
        if (!instance) return;
        if (current !== revision) { instance.dispose(); return; }
        scene.current = instance;
        instance.setPaused(pausedPreference.current);
        setReady(true);
      } catch {
        // The same artwork and navigation remain usable without a graphics context.
      }
    }

    const loseContext = (event: Event) => {
      event.preventDefault();
      ++revision;
      release();
      setReady(false);
    };
    const restoreContext = () => { void sync(); };
    void sync();
    surface.addEventListener("webglcontextlost", loseContext);
    surface.addEventListener("webglcontextrestored", restoreContext);
    preferences.addEventListener("change", sync);
    return () => {
      ++revision;
      window.clearTimeout(entryTimer.current);
      release();
      surface.removeEventListener("webglcontextlost", loseContext);
      surface.removeEventListener("webglcontextrestored", restoreContext);
      preferences.removeEventListener("change", sync);
    };
  }, [artwork, reel]);

  const playing = motionAllowed && stageVisible && !paused && !entering;
  useEffect(() => {
    if (!playing || reel || movies.length < 2) return;
    const timer = window.setTimeout(() => setSelected((selected+1)%movies.length), 9500);
    return () => window.clearTimeout(timer);
  }, [playing, selected, reel, movies.length]);

  const isSaved = saved.includes(movie.id);
  const art = movie.contentSource === "fictional-demo" && movie.id !== "quiet-beyond"
    ? heroArtwork(movie).at(-1) : movie.backdrop;
  function choose(index: number) {
    setSelected(index);
    setPaused(true);
    pausedPreference.current = true;
    scene.current?.setPaused(true);
  }

  return (
    <section id="home" className={styles.room} aria-labelledby="cinema-title" data-projection-room data-renderer={ready ? "webgl" : "still"} data-entering={entering}>
      <div className={styles.stage} ref={stage} data-motion-playing={playing} data-reel={reel}>
        <div className={styles.orbit} aria-hidden="true" data-hero-orbit>
          {orbitArtwork.map((source, index) => <div key={source} className={styles.orbitFrame} data-orbit-frame style={{
            "--distance": `${index * 100 / orbitArtwork.length}%`,
            "--delay": `-${(index + 0.45) * 22 / orbitArtwork.length}s`,
          } as CSSProperties}>
            <Artwork src={source} alt="" fill sizes="(max-width: 650px) 120px, 285px" />
          </div>)}
        </div>
        <div className={styles.projectedArt} key={movie.id} aria-hidden="true">
          <Artwork src={art || movie.backdrop || movie.poster} alt="" fill sizes="100vw" loading="eager" />
        </div>
        <div className={styles.content}>
          <div className={styles.current} key={movie.id}>
            <p className={styles.kicker}>Featured {movie.format.toLowerCase()}</p>
            <h1 id="cinema-title" data-title={movie.contentSource === "fictional-demo" ? movie.id : undefined}>{movie.title}</h1>
            <p className={styles.meta}>{[movie.releaseYear || "", movie.runtime, ...movie.genres].filter(Boolean).join("   •   ")}</p>
            <p className={styles.synopsis}>{movie.synopsis}</p>
          </div>
          <div className={styles.actions} data-film-actions onFocus={() => choose(selected)}>
            <Link className={styles.primary} href={href} aria-label={`${titleAction}: ${movie.title}`} onNavigate={event => {
              if (entryTimer.current !== undefined) {
                event.preventDefault();
                return;
              }
              if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !scene.current) return;
              event.preventDefault();
              setEntering(true);
              scene.current.enter();
              entryTimer.current = window.setTimeout(() => {
                router.push(href);
                entryTimer.current = window.setTimeout(() => {
                  entryTimer.current = undefined;
                  setEntering(false);
                }, 2000);
              }, 740);
            }}>
              {titleAction}
            </Link>
            <button type="button" aria-pressed={isSaved} onClick={() => toggleSaved(movie.id)}>{isSaved ? "✓ Saved" : "+ Watchlist"}</button>
          </div>
          {storageError && <small>Saved for this visit only.</small>}
        </div>
        <div className={styles.object} ref={host} aria-hidden="true">
          <div className={styles.floor} />
          <Artwork src="/projection/flurzi-face.webp" alt="" width={697} height={760} className={styles.fallback} loading="eager" unoptimized />
          <canvas ref={canvas} className={styles.canvas} />
        </div>
        <div className={styles.controls}>
          {movies.map((item,index) => <button key={item.id} type="button" className={styles.dot} aria-label={item.title} aria-pressed={index === selected} onClick={() => choose(index)} />)}
          {motionAllowed && <button className={styles.pause} type="button" aria-label={paused ? "Resume motion" : "Pause motion"} onClick={() => {
            pausedPreference.current = !paused;
            scene.current?.setPaused(!paused);
            setPaused(!paused);
          }}><span aria-hidden="true" data-paused={paused} /></button>}
          <button type="button" aria-pressed={reel} className={styles.reelControl} onClick={() => setReel(!reel)}>{reel ? "Show artwork" : "Film reel"}</button>
        </div>
      </div>
      <MovieRows titles={titles} saved={saved} />
      {entering ? <div className={styles.entrance} aria-hidden="true">
        <Artwork src={movie.backdrop || movie.poster} alt="" fill sizes="100vw" loading="eager" />
        <span>{movie.title}</span>
      </div> : null}
    </section>
  );
}
