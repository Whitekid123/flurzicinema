"use client";

import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DevelopmentNotice } from "@/components/ui/DevelopmentNotice";
import { leadArtwork, useDemoArtwork } from "@/lib/demo-artwork";
import { useSavedStories } from "@/lib/useSavedStories";
import type { PublicTitle } from "@/types/public";
import { EditorialFinale } from "./EditorialScenes";
import type { TmdbMovie } from "@/lib/tmdb";
import { MovieShelves } from "@/components/tmdb/MovieShelves";
import type { MovieShelves as Shelves } from "@/lib/tmdb/types";
import { MovieGallery } from "./MovieGallery";
import { MovieRows } from "./MovieRows";
import { PublicWelcome } from "./PublicWelcome";
import styles from "./cinema-home.module.css";

const viewingTools = [
  { title: "StoryMatch", copy: "Find something to watch by mood.", href: "/features#storymatch" },
  { title: "Cinema Rooms", copy: "Preview how to bring friends into a shared movie night.", href: "/features#rooms" },
  { title: "DataSense", copy: "Compare likely data use before you watch.", href: "/features#datasense" },
  { title: "Open Cinema Reel", copy: "Explore the interactive film gallery.", href: "/cinema-reel" },
];

export function CinemaHome({ titles, demo, shelves, movies = [] }: { titles: PublicTitle[]; demo: boolean; movies?: TmdbMovie[]; shelves?: Shelves | null }) {
  const { saved } = useSavedStories();
  const choices = useDemoArtwork();
  const artwork = titles
    .filter(title => title.backdrop || title.poster)
    .sort((a, b) => Number(b.featured) - Number(a.featured) ||
      Number(Boolean(b.backdrop)) - Number(Boolean(a.backdrop)));
  const featured = leadArtwork(artwork.slice(0, 4), artwork, demo ? choices.home : undefined);

  return (
    <div className={styles.home}>
      <Header />
      <DevelopmentNotice />
      <main id="main">
        <PublicWelcome titles={featured} />
        {shelves && <MovieShelves movies={shelves} />}
        <MovieGallery movies={movies} compact />
        {titles.length > 0 && (
          <section id="catalogue" className={styles.catalog} aria-label="Browse the collection">
            <MovieRows titles={titles} saved={saved} separateFormats />
          </section>
        )}
        <section className={styles.viewingTools} aria-labelledby="viewing-tools-title">
          <h2 id="viewing-tools-title">Explore Flurzi Cinema</h2>
          <ul>
            {viewingTools.map(tool => (
              <li key={tool.href}>
                <Link href={tool.href}>
                  <strong>{tool.title}</strong>
                  <span>{tool.copy}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      {featured[0] && <EditorialFinale movie={featured[0]} homeClassName={styles.homeFinale} />}
      <Footer demoArtwork={demo} />
    </div>
  );
}
