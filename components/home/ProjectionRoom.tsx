"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Artwork } from "@/components/ui/Artwork";
import { titleHref } from "@/data/catalog";
import { useMovieCatalog } from "@/lib/CinemaCatalog";
import styles from "./projection-room.module.css";
import type { createProjectionScene } from "./ProjectionScene";

type ProjectionScene = NonNullable<Awaited<ReturnType<typeof createProjectionScene>>>;

export function ProjectionRoom() {
  const movies = useMovieCatalog();
  const featured = movies.findIndex(movie => movie.featured);
  const [selected, setSelected] = useState(Math.max(0, featured));
  const [ready, setReady] = useState(false);
  const [entering, setEntering] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ProjectionScene | null>(null);
  const entryTimer = useRef<number | undefined>(undefined);
  const router = useRouter();
  const movie = movies[selected] ?? movies[0];
  const href = titleHref({ slug: movie.slug || movie.id, format: movie.format });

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
      if (preferences.matches || !target || !surface) return;
      try {
        const { createProjectionScene } = await import("./ProjectionScene");
        if (current !== revision) return;
        const instance = await createProjectionScene(target, surface, () => current === revision);
        if (!instance) return;
        if (current !== revision) { instance.dispose(); return; }
        scene.current = instance;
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
  }, []);

  return (
    <section id="home" className={styles.room} aria-labelledby="cinema-title" data-projection-room data-renderer={ready ? "webgl" : "still"} data-entering={entering}>
      <div className={styles.stage}>
        <div className={styles.haze} aria-hidden="true" />
        {movie.backdrop || movie.poster ? <div className={styles.projectedArt} key={movie.id} aria-hidden="true">
          <Artwork src={movie.backdrop || movie.poster} alt="" fill sizes="(max-width: 650px) 100vw, 62vw" loading="eager" />
        </div> : null}
        <div className={styles.beam} aria-hidden="true" />
        <div className={styles.stageLine} aria-hidden="true" />
        <div className={styles.content}>
          <p className={styles.kicker}>Flurzi Cinema</p>
          <h1 id="cinema-title">The Projection <em>Room</em></h1>
          <div className={styles.current} key={movie.id} aria-live="polite" aria-atomic="true">
            <p className={styles.currentMeta}>{movie.format} {movie.genre ? <span> / {movie.genre}</span> : null}</p>
            <h2>{movie.title}</h2>
            <p className={styles.synopsis}>{movie.synopsis}</p>
          </div>
          <div className={styles.actions}>
            <Link className={styles.primary} href={href} aria-label={`Enter the frame: ${movie.title}`} onNavigate={event => {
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
              Enter the frame <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.catalog} href="/explore">Explore catalog</Link>
          </div>
        </div>
        <div className={styles.object} ref={host} aria-hidden="true">
          <div className={styles.halo} />
          <div className={styles.floor} />
          <Artwork src="/projection/flurzi-face.webp" alt="" width={697} height={760} className={styles.fallback} loading="eager" unoptimized />
          <canvas ref={canvas} className={styles.canvas} />
        </div>
        {ready ? <button type="button" className={styles.replay} onClick={() => scene.current?.replay()} disabled={entering}>
          <span aria-hidden="true">↻</span> Replay reveal
        </button> : null}
      </div>
      <div className={styles.programme}>
        <div className={styles.programmeHeader}>
          <h2>Choose a film frame</h2>
          <form role="search" action="/explore" className={styles.search}>
            <label className="sr-only" htmlFor="projection-search">Find a film or series</label>
            <input id="projection-search" name="q" type="search" placeholder="Search titles" />
            <button type="submit" aria-label="Search titles">→</button>
          </form>
        </div>
        <ul className={styles.frames} aria-label="Film frames">
          {movies.map((item, index) => <li key={item.id}>
            <button type="button" className={styles.frame} aria-pressed={movie.id === item.id} disabled={entering} onClick={() => setSelected(index)}>
              <span className={styles.thumbnail}><Artwork src={item.backdrop || item.poster} alt="" fill sizes="(max-width: 680px) 135px, (max-width: 1100px) 18vw, 220px" /></span>
              <span className={styles.frameName}>{item.title}</span>
            </button>
          </li>)}
        </ul>
      </div>
      {entering ? <div className={styles.entrance} aria-hidden="true">
        <Artwork src={movie.backdrop || movie.poster} alt="" fill sizes="100vw" loading="eager" />
        <span>{movie.title}</span>
      </div> : null}
    </section>
  );
}
