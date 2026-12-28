"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { BrandWordmark } from "@/components/ui/BrandWordmark";
import { titleHref } from "@/data/catalog";
import { useSavedStories } from "@/lib/useSavedStories";
import type { PublicTitle } from "@/types/public";
import styles from "./cinema-home.module.css";

const introKey = "flurzi-home-splash";

export function PublicWelcome({ titles }: { titles: PublicTitle[] }) {
  const splash = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string>();
  const { saved, toggleSaved, storageError } = useSavedStories();
  const title = titles.find(item => item.id === selected) ?? titles[0];
  const isSaved = title && saved.includes(title.id);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(introKey)) return;
      sessionStorage.setItem(introKey, "seen");
      splash.current?.setAttribute("data-playing", "true");
    } catch {
      // The page remains available when browser storage is unavailable.
    }
  }, []);

  return (
    <section className={styles.welcome} aria-label="Featured titles" data-has-art={Boolean(title)}>
      <div className={styles.splash} ref={splash} aria-hidden="true">
        <BrandWordmark />
      </div>
      {title && (
        <div className={styles.scene} key={title.id} aria-hidden="true">
          <Artwork
            src={title.backdrop || title.poster}
            alt=""
            fill
            loading="eager"
            fetchPriority={title.id === titles[0]?.id ? "high" : "auto"}
            sizes="(max-width: 700px) 100vw, 72vw"
          />
        </div>
      )}
      <div className={styles.heroInner}>
        <div className={styles.story} key={title?.id} aria-live="polite" aria-atomic="true">
          {title && <p className={styles.kicker}>Featured {title.format.toLowerCase()}{title.contentSource === "fictional-demo" ? " · Demo catalog" : ""}</p>}
          <h1>{title?.title ?? "Find your next story."}</h1>
          {title && (
            <p className={styles.metadata}>
              {[title.releaseYear || "", title.genres[0], title.runtime === "Runtime unannounced" ? "" : title.runtime].filter(Boolean).join(" · ")}
            </p>
          )}
          <p className={styles.synopsis}>{title?.synopsis ?? "Explore films and series on Flurzi Cinema."}</p>
        </div>
        <div className={styles.actions}>
          {title ? (
            <>
              <Link href={titleHref(title)} className={styles.primary}>
                {title.format === "Series" ? "View series details" : "View film details"}
              </Link>
              <button type="button" className={styles.secondary} onClick={() => toggleSaved(title.id)} aria-pressed={isSaved}>
                <span aria-hidden="true">{isSaved ? "✓" : "+"}</span> {isSaved ? "Saved" : "Watchlist"}
              </button>
            </>
          ) : <Link href="/explore" className={styles.primary}>Explore the catalog</Link>}
          <Link href="/catalogue" className={styles.secondary}>Movie guide <span aria-hidden="true">→</span></Link>
        </div>
        {storageError && <p className={styles.notice} role="status">Saved for this visit.</p>}
      </div>
      {titles.length > 1 && (
        <div className={styles.picker} role="group" aria-label="Choose featured title">
          {titles.map((item) => (
            <button key={item.id} type="button" aria-label={item.title} aria-pressed={title?.id === item.id} onClick={() => setSelected(item.id)}>
              <Artwork src={item.backdrop || item.poster} alt="" fill sizes="104px" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
