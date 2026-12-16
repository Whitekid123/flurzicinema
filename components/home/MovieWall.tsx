"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { heroArtwork } from "@/lib/heroArtwork";
import type { Movie } from "@/types/cinema";
import { HeroPointerTrail } from "./HeroPointerTrail";
import styles from "./movie-wall.module.css";

export function MovieWall({titles, onMovie}: {titles: Movie[]; onMovie: (movie: Movie) => void}) {
  const root = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(true);
  const scenes = useMemo(() => {
    const list = titles.slice(0, 24).map(movie => ({movie, shots:heroArtwork(movie)}));
    return [0,1,2].flatMap(i => list.flatMap(({movie, shots}) =>
      shots[i] ? [{src:shots[i],title:movie.title,movie}] : []));
  }, [titles]);
  const playing = visible && !paused && !focused && !hovered && !reduce;
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => {setVisible(inView && !document.hidden);setReduce(motion.matches);};
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(host);
    update();
    document.addEventListener("visibilitychange",update);
    motion.addEventListener("change",update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange",update);
      motion.removeEventListener("change",update);
    };
  }, []);
  useEffect(() => {
    if (!playing || scenes.length < 2) return;
    const timer = setInterval(() => setOffset(n => (n+1)%scenes.length), 5200);
    return () => clearInterval(timer);
  }, [playing, scenes.length]);
  if (!scenes.length) return null;
  return <section ref={root} aria-labelledby="wall-title" className={styles.section}>
    <div className={styles.heading}>
      <h2 id="wall-title">Scene gallery</h2>
      {scenes.length > 1 && <div className={styles.controls}>
        {!reduce && <button onClick={() => setPaused(!paused)}>{paused ? "Resume gallery" : "Pause gallery"}</button>}
        <button onClick={() => setOffset(n => (n+1)%scenes.length)}>Next scenes</button>
      </div>}
    </div>
    <div className={styles.field} data-scene-wall data-running={playing}>
      <div className={styles.boxes} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onPointerEnter={e => {if(e.pointerType==="mouse") setHovered(true)}} onPointerLeave={()=>setHovered(false)}>
        {scenes.slice(0, 5).map((_,i) => {
          const scene = scenes[(offset+i)%scenes.length];
          return <button key={i} onClick={() => onMovie(scene.movie)} aria-label={"Explore "+scene.title}>
            <span key={scene.src}>
              <Artwork src={scene.src} alt="" fill sizes="(max-width:700px) 48vw, 34vw" />
              <strong>{scene.title}</strong>
            </span>
          </button>;
        })}
      </div>
      <HeroPointerTrail scenes={scenes} disabled={paused || reduce || !visible} />
    </div>
  </section>;
}
