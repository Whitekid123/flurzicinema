"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { BrandWordmark } from "@/components/ui/BrandWordmark";
import { artworkSurfaces, saveDemoArtwork, useDemoArtwork, type ArtworkSurface, type DemoArtworkSelection } from "@/lib/demo-artwork";
import type { PublicTitle } from "@/types/public";
import styles from "./demo-artwork.module.css";

const surfaces = Object.keys(artworkSurfaces) as ArtworkSurface[];
const previewLinks = { home: "/", signIn: "/login", signUp: "/signup" };

export function DemoArtworkDashboard({ titles }: { titles: PublicTitle[] }) {
  const saved = useDemoArtwork();
  const [draft, setDraft] = useState<DemoArtworkSelection>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  function commit(selection: DemoArtworkSelection) {
    try {
      saveDemoArtwork(selection);
      setDraft({});
      setMessage(Object.keys(selection).length ? "Artwork choices saved in this browser." : "Default artwork restored.");
      setError(false);
    } catch {
      setMessage("This browser could not save your changes.");
      setError(true);
    }
  }

  return (
    <main className={styles.dashboard}>
      <header>
        <Link href="/" aria-label="Flurzi Cinema home"><BrandWordmark /></Link>
        <h1>Demo artwork</h1>
        <p>Choose the first image shown on each screen. Your changes apply in this browser.</p>
      </header>
      <form onSubmit={event => {
        event.preventDefault();
        const selection: DemoArtworkSelection = {};
        for (const surface of surfaces) {
          const id = draft[surface] ?? saved[surface];
          if (titles.some(title => title.id === id)) selection[surface] = id;
        }
        commit(selection);
      }}>
        <div className={styles.grid}>
          {surfaces.map(surface => {
            const selection = draft[surface] ?? saved[surface] ?? "";
            const title = titles.find(item => item.id === selection);
            const preview = title ?? titles[0];
            return (
              <section className={styles.card} key={surface} aria-label={artworkSurfaces[surface]}>
                {preview && <div className={styles.preview}>
                  <Artwork src={preview.backdrop || preview.poster} alt="" fill sizes="(max-width: 700px) 100vw, 31vw" />
                </div>}
                <div className={styles.cardContent}>
                  <label htmlFor={surface}>{artworkSurfaces[surface]}</label>
                  <select id={surface} value={title?.id ?? ""} onChange={event => {
                    setDraft({ ...draft, [surface]: event.target.value });
                    setMessage("");
                  }}>
                    <option value="">Use default artwork</option>
                    {titles.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </select>
                  <Link href={previewLinks[surface]}>Open {artworkSurfaces[surface].toLowerCase()}</Link>
                </div>
              </section>
            );
          })}
        </div>
        <div className={styles.actions}>
          <button className="button" type="submit">Save artwork</button>
          <button className={styles.reset} type="button" onClick={() => commit({})}>Restore defaults</button>
        </div>
        {message && <p className={styles.message} role={error ? "alert" : "status"}>{message}</p>}
      </form>
    </main>
  );
}
