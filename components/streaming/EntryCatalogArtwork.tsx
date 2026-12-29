"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Artwork } from "@/components/ui/Artwork";

type Slide = { id: number; title: string; src: string };
const rotationDelay = 7000;
const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribeMotion(listener: () => void) {
  const preference = window.matchMedia(reducedMotion);
  preference.addEventListener("change", listener);
  return () => preference.removeEventListener("change", listener);
}

export function EntryCatalogArtwork({ slides, rotates }: { slides: Slide[]; rotates: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [creditFocused, setCreditFocused] = useState(false);
  const motionAllowed = useSyncExternalStore(subscribeMotion, () => !window.matchMedia(reducedMotion).matches, () => false);
  const canRotate = rotates && slides.length > 1 && motionAllowed;
  const playing = canRotate && !paused && !creditFocused;
  const slide = slides[index];

  useEffect(() => {
    if (!playing) return;
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => setIndex((index + 1) % slides.length), rotationDelay);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [index, playing, slides.length]);

  return (
    <div className="auth-catalog-art">
      <div className="auth-catalog-frame" key={slide.id} aria-hidden="true">
        <Artwork src={slide.src} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" loading="eager" />
        <div className="auth-cinema-shade" />
      </div>
      <div className="auth-catalog-controls">
        <div aria-live={playing ? "off" : "polite"} className="auth-catalog-credit">
          <span className="auth-catalog-label">TMDB</span>
          <a href={`https://www.themoviedb.org/movie/${slide.id}`} target="_blank" rel="noopener noreferrer" onFocus={() => setCreditFocused(true)} onBlur={() => setCreditFocused(false)}>{slide.title}</a>
        </div>
        {slides.length > 1 && (
          <div className="auth-catalog-picker" aria-label="Choose featured artwork" role="group">
            {canRotate && <button className="auth-catalog-rotation" type="button" aria-label={paused ? "Play artwork" : "Pause artwork"} data-paused={paused} onClick={() => setPaused(!paused)} />}
            {slides.map((item, position) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { setIndex(position); setPaused(true); }}
                aria-label={item.title}
                aria-pressed={slide.id === item.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
