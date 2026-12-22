"use client";

import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DevelopmentNotice } from "@/components/ui/DevelopmentNotice";
import { useSavedStories } from "@/lib/useSavedStories";
import type { PublicTitle } from "@/types/public";
import { MovieRows } from "./MovieRows";
import { PublicWelcome } from "./PublicWelcome";
import styles from "./cinema-home.module.css";

export function CinemaHome({ titles }: { titles: PublicTitle[] }) {
  const { saved } = useSavedStories();
  const featured = titles
    .filter(title => title.backdrop || title.poster)
    .sort((a, b) => Number(b.featured) - Number(a.featured) ||
      Number(Boolean(b.backdrop)) - Number(Boolean(a.backdrop)))
    .slice(0, 4);

  return (
    <div className={styles.home}>
      <Header />
      <DevelopmentNotice />
      <main id="main">
        <PublicWelcome titles={featured} />
        {titles.length > 0 && (
          <section id="catalogue" className={styles.catalog} aria-label="Browse the collection">
            <MovieRows titles={titles} saved={saved} />
          </section>
        )}
        <section className={styles.reel} aria-labelledby="reel-title">
          <div>
            <h2 id="reel-title">Cinema Reel</h2>
            <p>Explore the interactive film gallery and try Flurzi Cinema’s viewing tools.</p>
          </div>
          <Link className={styles.secondary} href="/cinema-reel">Open Cinema Reel</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
