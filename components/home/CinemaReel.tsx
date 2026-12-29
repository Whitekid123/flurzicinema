"use client";
import { useRef, useState } from "react";
import { Artwork as Image } from "@/components/ui/Artwork";
import Link from "next/link";
import { CinemaCatalogProvider, useMovieCatalog } from "@/lib/CinemaCatalog";
import type { PublicTitle } from "@/types/public";
import { titleHref } from "@/data/catalog";
import type { Movie } from "@/types/cinema";
import { Attribution } from "@/components/tmdb/Attribution";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

import { Modal } from "@/components/ui/Modal";

import { useEditorialMotion } from "@/components/motion/useEditorialMotion";

import { Vault } from "./VaultExperience";
import { FallingFilms } from "./FallingFilms";
import { MovieWall } from "./MovieWall";
import { ProjectionRoom } from "./ProjectionRoom";
import { FeaturedExhibition } from "./FeaturedExhibition";

import { useSavedStories } from "@/lib/useSavedStories";
import { EditorialSpotlight, EditorialFinale } from "./EditorialScenes";

export function CinemaReel({ titles }: { titles: PublicTitle[] }) {
  if (!titles.length) return <div className="public-home-handover"><Header /><main id="main" className="wrap section-space"><h1>Cinema Reel</h1><p>The collection is temporarily unavailable.</p><Link href="/">Return home</Link></main><Footer /></div>;
  return <CinemaCatalogProvider titles={titles.slice(0, 5)}><CinemaReelContent titles={titles} /></CinemaCatalogProvider>;
}
function CinemaReelContent({titles}: {titles: PublicTitle[]}) {
  const movies = useMovieCatalog();
  const series = movies.find(movie => movie.format === "Series") || movies[0];
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Movie | null>(null);
  const { saved, toggleSaved, storageError } = useSavedStories();

  useEditorialMotion(root);
  return (
    <div ref={root} className="cinema-home editorial-home public-home-handover">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header showSkipLink={false} />
      <main id="main">
        <div className="wrap reel-page-heading"><h1>Cinema Reel</h1></div>
        <div id="catalogue">

          <ProjectionRoom titles={titles} />
        </div>
        <FallingFilms onMovie={setSelected} />
        <FeaturedExhibition onMovie={setSelected} />
        <Vault onMovie={setSelected} />
        <MovieWall titles={titles} onMovie={setSelected} />


        <EditorialSpotlight movie={series} onMovie={setSelected} />

        <div className="wrap"><Attribution /></div>
        <EditorialFinale movie={movies[0]} />
      </main>
      <Footer />
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)} wide>
          <div className="movie-modal-art">
            <Image
              src={selected.backdrop}
              alt=""
              fill
              sizes="(max-width: 700px) 100vw, 800px"
            />
            <span className="modal-art-shade" />
          </div>
          <div className="movie-modal-copy">
            <span className="label">{selected.availability}</span>
            <h2>{selected.title}</h2>
            <p className="movie-meta">
              {selected.releaseYear} <span>·</span> {selected.genre}{" "}
              <span>·</span> {selected.runtime} <span>·</span> {selected.format}
            </p>
            <p>{selected.synopsis}</p>
            <button
              className={`button ${saved.includes(selected.id) ? "button-outline" : ""}`}
              onClick={() => toggleSaved(selected.id)}
            >
              {saved.includes(selected.id)
                ? "✓ Saved · Remove from watchlist"
                : "+ Add to watchlist"}
            </button>
            <Link className="text-link" href={titleHref({ slug: selected.slug || selected.id, format: selected.format })}>View full title details</Link>
            <p className="feature-footnote" aria-live="polite">
              {saved.includes(selected.id)
                ? storageError
                  ? "Saved for this visit. Browser storage is unavailable."
                  : "Saved in this browser. No account needed."
                : "Save this title to find it later in Explore."}
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
